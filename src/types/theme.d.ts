import "@mui/material/styles";

declare module "@mui/material/styles" {
  interface TypeBackground {
    tableHeader: string;
  }

  interface Palette {
    link: {
      primary: string;
      secondary: string;
    };
    chip: {
      primary: string;
      secondary: string;
    };
  }
}
