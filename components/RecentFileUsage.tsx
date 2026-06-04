import ActionDropdown from "@/components/ActionDropdown";
import Thumbnail from "@/components/Thumbnail";
import FormattedDateTime from "@/components/FormattedDateTime";
import { getFiles } from "@/lib/actions/file.actions";
import type { FileRow } from "@/types";

const RecentFileUsage = async () => {
  const files = await getFiles({ limit: 10, sort: "$updatedAt-desc" });

  return (
    <section className="dashboard-recent-files">
      <h2 className="h3 mb-6 text-light-100">Archivos recientes</h2>

      {files.total > 0 ? (
        <ul className="flex flex-col gap-6">
          {files.rows.map((file: FileRow) => (
            <li key={file.$id} className="recent-file-row">
              <div className="recent-file-details">
                <Thumbnail
                  type={file.type}
                  extension={file.extension}
                  url={file.url}
                />
                <div className="recent-file-info">
                  <p className="recent-file-name">{file.name}</p>
                  <FormattedDateTime
                    date={file.$createdAt}
                    className="recent-file-date"
                  />
                </div>
              </div>
              <div className="recent-file-actions">
                <ActionDropdown file={file} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-list">No hay archivos subidos</p>
      )}
    </section>
  );
};

export default RecentFileUsage;
