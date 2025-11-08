import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  FormControl,
  Select,
  MenuItem,
  Chip,
  Avatar,
  Button,
  IconButton,
  Drawer,
} from '@mui/material';
import { FamilyRestroom } from '@mui/icons-material';
import SettingsIcon from '@mui/icons-material/Settings';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import { useAppStore } from '../store/appStore';
import { themeConfigs } from '../theme/AppTheme';
import SettingsPanel from '../SettingsPanel';

interface User {
  id?: string;
  username?: string;
  isAuthenticated: boolean;
}

interface FamilyProfile {
  id: string;
  family_name: string;
  family_type: string;
}

interface AppHeaderProps {
  user: User;
  selectedFamilyProfile?: FamilyProfile | null;
  onLogout: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  user,
  selectedFamilyProfile,
  onLogout,
}) => {
  const { theme: currentTheme, setTheme: setCurrentTheme } = useAppStore();
  const [open, setOpen] = useState(false);

  const changeTheme = (newTheme: string): void => {
    setCurrentTheme(newTheme);
    localStorage.setItem('familyTheme', newTheme);
  };

  return (
    <AppBar position="static" elevation={4}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          🔥 Family Connection Platform
        </Typography>

        {/* Theme Chooser */}
        <FormControl size="small" sx={{ mr: 2, minWidth: 160 }}>
          <Select
            value={currentTheme}
            onChange={(e: any) =>
              changeTheme((e.target as HTMLInputElement).value)
            }
            displayEmpty
            inputProps={{ 'aria-label': 'Choose theme' }}
            sx={{
              color: 'white',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255,255,255,0.18)',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(255,255,255,0.35)',
              },
              '& .MuiSvgIcon-root': { color: 'white' },
            }}
          >
            {Object.entries(themeConfigs).map(([key, config]) => (
              <MenuItem
                key={key}
                value={key}
                aria-label={`Select ${config.name}`}
              >
                {config.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {user?.isAuthenticated && (
          <>
            <Button
              color="inherit"
              href="/calendar"
              sx={{ color: 'white', mr: 1 }}
              startIcon={<CalendarMonthIcon />}
            >
              Calendar
            </Button>
            <IconButton
              color="inherit"
              sx={{ mr: 1 }}
              onClick={() => setOpen(true)}
              aria-label="Open settings"
            >
              <SettingsIcon />
            </IconButton>
            <Drawer anchor="right" open={open} onClose={() => setOpen(false)}>
              <div style={{ width: 360, padding: 16 }}>
                <SettingsPanel />
              </div>
            </Drawer>
            <Button color="inherit" href="/" sx={{ color: 'white', mr: 2 }}>
              Launch
            </Button>
            <Chip
              avatar={
                <Avatar sx={{ bgcolor: 'secondary.main' }}>
                  {user.username?.[0]?.toUpperCase() || 'U'}
                </Avatar>
              }
              label={user.username}
              sx={{ color: 'white', borderColor: 'white', mr: 1 }}
              variant="outlined"
            />
            {selectedFamilyProfile && (
              <Chip
                icon={<FamilyRestroom />}
                label={`${selectedFamilyProfile.family_name} (${selectedFamilyProfile.family_type.replace('_', ' ')})`}
                sx={{ color: 'white', borderColor: 'white', mr: 1 }}
                variant="outlined"
                size="small"
              />
            )}
            <Button color="inherit" onClick={onLogout} sx={{ color: 'white' }}>
              Logout
            </Button>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};
