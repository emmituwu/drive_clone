import Sort from "@/components/Sort";
import Card from "@/components/Card";
import { getPageTitle, sortTypes } from "@/constants";
import { getFiles } from "@/lib/actions/file.actions";
import { getFileTypesParams } from "@/lib/utils";
import type { FileRow, FileType, SearchParamProps } from "@/types";

const Page = async ({ searchParams, params }: SearchParamProps) => {
  const type = ((await params)?.type as string) || "";
  const searchText = ((await searchParams)?.query as string) || "";
  const sort = ((await searchParams)?.sort as string) || sortTypes[0].value;

  const types = getFileTypesParams(type) as FileType[];
  const pageTitle = getPageTitle(type);

  const files = await getFiles({ types, searchText, sort });

  return (
    <div className="page-container">
      <section className="w-full text-left">
        <h1 className="h1">{pageTitle}</h1>

        <div className="total-size-section">
          <p className="body-1">
            Total: <span className="h5">0 MB</span>
          </p>

          <div className="sort-container">
            <p className="body-1 hidden text-light-200 sm:block">
              Ordenar por:
            </p>
            <Sort />
          </div>
        </div>
      </section>

      {files.total > 0 ? (
        <section className="file-list">
          {files.rows.map((file: FileRow) => (
            <Card key={file.$id} file={file} />
          ))}
        </section>
      ) : (
        <p className="empty-list">No hay archivos subidos</p>
      )}
    </div>
  );
};

export default Page;
