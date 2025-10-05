// Temporary shim: only override the Grid module types to avoid blocking the rest
// of the @mui/material type exports. This keeps the change minimal while we plan
// a proper migration to Grid2 or update @mui types in the project.

declare module '@mui/material/Grid' {
  const Grid: any;
  export default Grid;
}

declare module '@mui/material/Unstable_Grid2' {
  const Grid2: any;
  export default Grid2;
}

export {};
