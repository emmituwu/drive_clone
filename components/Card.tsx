import Link from "next/link";

import ActionDropdown from "@/components/ActionDropdown";
import FormattedDateTime from "@/components/FormattedDateTime";
import Thumbnail from "@/components/Thumbnail";
import { convertFileSize } from "@/lib/utils";
import type { FileRow } from "@/types";

const Card = ({ file }: { file: FileRow }) => {
  return (
    <div className="file-card">
      <div className="flex justify-between">
        <Link href={file.url} target="_blank" rel="noopener noreferrer">
          <Thumbnail
            type={file.type}
            extension={file.extension}
            url={file.url}
            className="!size-20"
          />
        </Link>

        <div className="flex flex-col items-end justify-between">
          <ActionDropdown file={file} />
          <p className="body-1">{convertFileSize(file.size)}</p>
        </div>
      </div>

      <Link
        href={file.url}
        target="_blank"
        rel="noopener noreferrer"
        className="file-card-details"
      >
        <p className="subtitle-2 line-clamp-1">{file.name}</p>
        <FormattedDateTime
          date={file.$createdAt}
          className="body-2 text-light-100"
        />
      </Link>
    </div>
  );
};

export default Card;
