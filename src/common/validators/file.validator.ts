import { FileValidator } from '@nestjs/common';

export class CustomMultipleFileTypeValidator extends FileValidator<{
  allowedMimeTypes: string[];
}> {
  constructor(
    protected readonly validationOptions: { allowedMimeTypes: string[] },
  ) {
    super(validationOptions);
  }

  isValid(
    files: Record<string, Express.Multer.File[]>,
  ): boolean | Promise<boolean> {
    for (const property in files) {
      const file: Express.Multer.File[] = files[property];
      for (const item of file) {
        if (!this.validationOptions.allowedMimeTypes.includes(item.mimetype))
          return false;
      }
    }

    return true;
  }
  buildErrorMessage(): string {
    return `Upload not allowed. Upload only files of type: ${this.validationOptions.allowedMimeTypes.join(
      ', ',
    )}`;
  }
}

export class CustomMultipleFileSizeValidator extends FileValidator<{
  maxSize: number;
  maxSizeInWords: string;
}> {
  constructor(
    protected readonly validationOptions: {
      maxSize: number;
      maxSizeInWords: string;
    },
  ) {
    super(validationOptions);
  }

  public isValid(files?: Record<string, Express.Multer.File[]>): boolean {
    for (const property in files) {
      const file: Express.Multer.File[] = files[property];
      for (const item of file) {
        console.log(item.size);
        if (item.size > this.validationOptions.maxSize) return false;
      }
    }

    return true;
  }

  public buildErrorMessage(): string {
    return `File size is above ${this.validationOptions.maxSizeInWords}`;
  }
}
