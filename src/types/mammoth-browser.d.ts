declare module "mammoth/mammoth.browser" {
  export function extractRawText(input: {
    arrayBuffer: ArrayBuffer;
  }): Promise<{ value: string }>;
  const mammothBrowser: {
    extractRawText: typeof extractRawText;
  };
  export default mammothBrowser;
}
