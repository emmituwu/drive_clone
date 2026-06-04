import Image from "next/image";
import Link from "next/link";

import FormattedDateTime from "@/components/FormattedDateTime";
import { convertFileSize, getUsageSummary } from "@/lib/utils";

interface TotalSpace {
  document: { size: number; latestDate: string };
  image: { size: number; latestDate: string };
  video: { size: number; latestDate: string };
  audio: { size: number; latestDate: string };
  other: { size: number; latestDate: string };
  used: number;
  all: number;
}

const UsageSummary = ({ totalSpace }: { totalSpace: TotalSpace }) => {
  const types = getUsageSummary(totalSpace);

  return (
    <ul className="dashboard-summary-list">
      {types.map(({ title, size, latestDate, icon, url }) => (
        <Link href={url} key={url} className="dashboard-summary-card block">
          <Image
            src={icon}
            alt={title}
            width={190}
            height={93}
            className="summary-type-icon"
          />
          <div className="summary-type-content">
            <h4 className="summary-type-size">
              {convertFileSize(size) || "0 Bytes"}
            </h4>
            <h5 className="summary-type-title">{title}</h5>
            <div className="summary-type-date">
              {latestDate ? (
                <FormattedDateTime
                  date={latestDate}
                  className="caption text-light-200"
                />
              ) : null}
            </div>
          </div>
        </Link>
      ))}
    </ul>
  );
};

export default UsageSummary;
