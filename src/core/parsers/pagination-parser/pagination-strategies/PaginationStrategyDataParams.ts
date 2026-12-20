import { parseDataParams } from "../../../../utils";
import { PaginationStrategy } from "./PaginationStrategy";

export class PaginationStrategyDataParams extends PaginationStrategy {
  readonly dataSelector: RegExp = /[from|page]\w*:(\d+)/;

  tryParseOffset(l: Element) {
    const p = l.getAttribute("data-parameters");
    const v =
      p?.match(new RegExp(this.dataSelector.source))?.[1] ||
      this.offsetMin.toString();
    return parseInt(v);
  }

  getPaginationLast() {
    const links = this.getPaginationElement()?.querySelectorAll(
      this.dataparamSelector,
    );

    const pages = Array.from(links || [], (l) => this.tryParseOffset(l));

    const lastPage = Math.max(...pages, this.offsetMin);

    if (this.overwritePaginationLast)
      return this.overwritePaginationLast(lastPage);

    return lastPage;
  }

  getPaginationOffset(): number {
    const link = this.getPaginationElement()?.querySelector(
      this.dataparamSelector,
    );
    return link ? this.tryParseOffset(link) : this.offsetMin;
  }

  getPaginationUrlGenerator() {
    const url = new URL(this.url.href);

    const parametersElement = this.getPaginationElement()?.querySelector(
      "a[data-block-id][data-parameters]",
    );
    const block_id = parametersElement?.getAttribute("data-block-id") || "";
    const parameters = parseDataParams(
      parametersElement?.getAttribute("data-parameters") || "",
    );

    const attrs: Record<string, string> = {
      block_id,
      function: "get_block",
      mode: "async",
      ...parameters,
    };

    Object.keys(attrs).forEach((k) => {
      url.searchParams.set(k, attrs[k]);
    });

    const paginationUrlGenerator = (n: number) => {
      Object.keys(attrs).forEach((k) => {
        (k.includes("from") || k.includes("page")) &&
          url.searchParams.set(k, n.toString());
      });
      url.searchParams.set("_", Date.now().toString());
      return url.href;
    };

    return paginationUrlGenerator;
  }

  static testLinks(doc: HTMLElement | Document = document): boolean {
    return doc.querySelector(this.defaultDataparamSelector) !== null;
  }
}
