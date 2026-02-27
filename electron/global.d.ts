export interface ElectronAPI {
  selectInputFile: () => Promise<string | null>;
  selectOutputFile: () => Promise<string | null>;
  convertFile: (inputPath: string, outputPath: string) => Promise<{ success: boolean; message: string }>;
  openFile: (filePath: string) => Promise<void>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
