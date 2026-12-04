/**
 * GLTFExporter (binary mode) reads Blobs through FileReader, which Node lacks.
 * This minimal shim covers the two methods it calls.
 */
class NodeFileReader {
  result: ArrayBuffer | string | null = null;
  onload: ((ev: unknown) => void) | null = null;
  onloadend: ((ev: unknown) => void) | null = null;

  private done(result: ArrayBuffer | string) {
    this.result = result;
    this.onload?.({ target: this });
    this.onloadend?.({ target: this });
  }

  readAsArrayBuffer(blob: Blob) {
    void blob.arrayBuffer().then((b) => this.done(b));
  }

  readAsDataURL(blob: Blob) {
    void blob.arrayBuffer().then((b) =>
      this.done(`data:${blob.type || 'application/octet-stream'};base64,${Buffer.from(b).toString('base64')}`),
    );
  }
}

if (!('FileReader' in globalThis)) {
  (globalThis as Record<string, unknown>).FileReader = NodeFileReader;
}
