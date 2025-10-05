// Override for MUI Grid module to treat Grid as an any-typed component.
// Short-term compatibility patch: replace with proper typing or migrate to Grid2 later.

declare module '@mui/material/Grid' {
  import * as React from 'react';
  const Grid: React.ComponentType<any>;
  export default Grid;
}

// Also allow named import style
declare module '@mui/material' {
  import * as React from 'react';
  export const Grid: React.ComponentType<any>;
}
