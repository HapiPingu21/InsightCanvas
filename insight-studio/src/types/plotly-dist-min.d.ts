declare module "plotly.js-dist-min" {
  import type { PlotlyHTMLElement, Data, Layout, Config } from "plotly.js";
  const Plotly: {
    react: (element: PlotlyHTMLElement | HTMLDivElement, data: Data[], layout?: Partial<Layout>, config?: Partial<Config>) => Promise<void>;
    purge: (element: PlotlyHTMLElement | HTMLDivElement) => void;
  };
  export default Plotly;
}
