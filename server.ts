import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

function getFhirConfig(): { serverUrl: string; accessToken: string } {
  const rawUrl =
    process.env.FHIR_SERVER_URL ||
    process.env.FHIR_BASE_URL ||
    '';
  const serverUrl = rawUrl.trim().replace(/\/+$/, '');
  const accessToken = (
    process.env.FHIR_ACCESS_TOKEN ||
    process.env.FHIR_BEARER_TOKEN ||
    ''
  ).trim();
  return { serverUrl, accessToken };
}

function buildOperationOutcome(
  severity: 'fatal' | 'error' | 'warning' | 'information',
  code: string,
  diagnostics: string
) {
  return {
    resourceType: 'OperationOutcome',
    issue: [
      {
        severity,
        code,
        diagnostics,
      },
    ],
  };
}

function redactServerHost(serverUrl: string): string | null {
  if (!serverUrl) return null;
  try {
    const parsed = new URL(serverUrl);
    return `${parsed.protocol}//${parsed.host}${parsed.pathname === '/' ? '' : parsed.pathname}`;
  } catch {
    return null;
  }
}

async function forwardFhirRequest(
  targetUrl: string,
  req: Request,
  res: Response,
  accessToken: string
) {
  const method = req.method.toUpperCase();
  const headers: Record<string, string> = {
    Accept: 'application/fhir+json, application/json',
  };

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  let body: string | undefined;
  if (method !== 'GET' && method !== 'HEAD' && method !== 'DELETE') {
    headers['Content-Type'] = 'application/fhir+json';
    if (req.body !== undefined && Object.keys(req.body).length > 0) {
      body = JSON.stringify(req.body);
    } else if (typeof req.body === 'string') {
      body = req.body;
    }
  }

  try {
    const upstream = await fetch(targetUrl, {
      method,
      headers,
      body,
      signal: AbortSignal.timeout(25000),
    });

    const contentType = upstream.headers.get('content-type') || 'application/fhir+json';
    const rawText = await upstream.text();

    res.status(upstream.status);
    res.setHeader('Content-Type', contentType.includes('json') ? 'application/fhir+json; charset=utf-8' : contentType);
    if (!rawText) {
      res.end();
      return;
    }
    res.send(rawText);
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach configured FHIR R4 server.';
    const isTimeout = message.toLowerCase().includes('timeout') || message.toLowerCase().includes('abort');
    res.status(isTimeout ? 504 : 502).json(
      buildOperationOutcome(
        'error',
        isTimeout ? 'timeout' : 'transient',
        `FHIR proxy request failed: ${message}`
      )
    );
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ type: ['application/json', 'application/fhir+json', 'application/*+json'], limit: '4mb' }));

  // Health & Configuration Status (never leaks access token)
  app.get('/api/fhir/status', (_req: Request, res: Response) => {
    const { serverUrl, accessToken } = getFhirConfig();
    res.json({
      configured: Boolean(serverUrl),
      hasServerUrl: Boolean(serverUrl),
      hasToken: Boolean(accessToken),
      serverHost: redactServerHost(serverUrl),
    });
  });

  // Pagination link proxy (prevents SSRF by validating target URL origin against configured FHIR_SERVER_URL)
  app.get('/api/fhir/page', async (req: Request, res: Response) => {
    const { serverUrl, accessToken } = getFhirConfig();
    if (!serverUrl) {
      res.status(503).json(
        buildOperationOutcome(
          'error',
          'not-supported',
          'FHIR_SERVER_URL environment variable is not configured on the server.'
        )
      );
      return;
    }

    const pageUrl = typeof req.query.url === 'string' ? req.query.url : '';
    if (!pageUrl) {
      res.status(400).json(
        buildOperationOutcome('error', 'required', 'Missing pagination url parameter.')
      );
      return;
    }

    try {
      const configuredParsed = new URL(serverUrl);
      const targetParsed = new URL(pageUrl);
      if (targetParsed.origin !== configuredParsed.origin) {
        res.status(403).json(
          buildOperationOutcome(
            'error',
            'forbidden',
            'Pagination URL origin does not match configured FHIR server.'
          )
        );
        return;
      }
      await forwardFhirRequest(targetParsed.toString(), req, res, accessToken);
    } catch {
      res.status(400).json(
        buildOperationOutcome('error', 'invalid', 'Invalid pagination URL supplied.')
      );
    }
  });

  // Primary FHIR R4 REST proxy
  app.use('/api/fhir/r4', async (req: Request, res: Response) => {
    const { serverUrl, accessToken } = getFhirConfig();
    if (!serverUrl) {
      res.status(503).json(
        buildOperationOutcome(
          'error',
          'not-supported',
          'FHIR_SERVER_URL is not configured. Please add FHIR_SERVER_URL and FHIR_ACCESS_TOKEN as environment variables / secrets.'
        )
      );
      return;
    }

    const relativePath = req.url.startsWith('/') ? req.url : `/${req.url}`;
    const targetUrl = `${serverUrl}${relativePath === '/' ? '' : relativePath}`;
    await forwardFhirRequest(targetUrl, req, res, accessToken);
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Diabetes Educator Clinical Workspace listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
