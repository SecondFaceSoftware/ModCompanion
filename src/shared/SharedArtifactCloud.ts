export interface S3FileInfo {
    objectKey: string;
    size: number;
    dateModified: Date;
}

export interface ListAllMapsReport {
    maps: Map<string, S3FileInfo[]>;
}

export interface ListAllEnginesReport {
    engines: S3FileInfo[];
}
