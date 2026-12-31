#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createServer } from './server.ts';

declare const POLYSINO_VERSION: string;
await createServer(POLYSINO_VERSION).connect(new StdioServerTransport());
