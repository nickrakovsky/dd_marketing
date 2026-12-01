import { setTimeout as delay } from 'node:timers/promises';

const temporaryStatuses = new Set([408, 429, 502, 503, 504, 520, 521, 522, 523, 524]);

export async function waitForDocument(url, { fetchImpl = fetch, sleep = delay } = {}) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    let reason;
    let retryable = true;
    try {
      const response = await fetchImpl(url, {
        headers: { Accept: 'text/html' },
        redirect: 'manual',
        signal: AbortSignal.timeout(8000),
      });
      const type = response.headers.get('content-type') ?? '';
      if (response.status === 200 && /^(text\/html|application\/xhtml\+xml)(?:\s*;|$)/i.test(type)) {
        await response.arrayBuffer();
        return;
      }
      reason = `HTTP ${response.status} (${type || 'no content type'})`;
      retryable = temporaryStatuses.has(response.status);
      await response.body?.cancel();
    } catch (error) {
      reason = error.message;
    }

    const message = `Document check ${attempt}/4 for ${url}: ${reason}`;
    if (!retryable || attempt === 4) throw new Error(message);
    console.warn(`[performance] ${message}; retrying in 5s`);
    await sleep(5000);
  }
}

export async function measureDocument(url, { audit, waitForReady = waitForDocument }) {
  try {
    return await audit(1);
  } catch (error) {
    // Lighthouse 13 records the navigation status in the English runtime error.
    const failure = error.runtimeError;
    const status = failure?.message?.match(/\(Status code: (\d{3})\)/)?.[1];
    if (failure?.code !== 'ERRORED_DOCUMENT_REQUEST' || !temporaryStatuses.has(Number(status))) throw error;
    console.warn(`[performance] Lighthouse received HTTP ${status} for ${url}; checking the document before one retry`);
  }
  await waitForReady(url);
  return audit(2);
}
