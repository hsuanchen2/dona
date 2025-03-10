import {
  Box,
  Button,
  Menu,
  MenuItem,
  ListItem,
  Divider,
  List,
  ListItemButton,
  Checkbox,
  ListItemText,
  ListItemIcon,
} from "@mui/material";

import {
  ArrowDropDown,
  FiberManualRecord,
  RadioButtonUnchecked,
  Check,
  RadioButtonChecked,
} from "@mui/icons-material";
import { useState } from "react";
import { useTheme } from "@mui/material/styles";

interface DirectorListProps {
  listStatus: string;
  uniqueHolderNames: Set<string>;
  checkedHolders: string[];
  legendColors: string[];
  toggleSelectAll: (status: boolean) => void;
  handleListItemClick: (value: string) => void;
  resetSelectedHolders: () => void;
}

const DirectorList: React.FC<DirectorListProps> = (props) => {
  const theme = useTheme();
  const {
    listStatus,
    toggleSelectAll,
    resetSelectedHolders,
    uniqueHolderNames,
    checkedHolders,
    handleListItemClick,
    legendColors,
  } = props;
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const handleClose = (): void => {
    setAnchorEl(null);
  };
  const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
    setAnchorEl(event.currentTarget);
  };
  const getListCheckboxColor = (index: number): string => {
    const colorPaletteLength = legendColors.length;
    if (index <= colorPaletteLength - 1) {
      return legendColors[index];
    }
    return legendColors[index % colorPaletteLength];
  };
  const open = Boolean(anchorEl);
  return (
    <>
      <Box
        width="100%"
        height="100%"
        sx={{
          width: "300px",
          borderLeft: "1px solid #e5e5e5",
          transition: "transform 0.3s ease",
          backgroundColor: theme.palette.background.paper,
        }}
      >
        <div style={{ padding: "10px" }}>
          <Button
            fullWidth
            variant="outlined"
            id="basic-button"
            aria-controls={open ? "basic-menu" : undefined}
            aria-haspopup="true"
            aria-expanded={open ? "true" : undefined}
            onClick={handleClick}
            endIcon={<ArrowDropDown />}
            sx={{ paddingY: 0 }}
          >
            {listStatus}
          </Button>
          <Menu
            id="basic-menu"
            anchorEl={anchorEl}
            open={open}
            onClose={handleClose}
            MenuListProps={{
              "aria-labelledby": "basic-button",
              sx: { width: anchorEl && anchorEl.offsetWidth },
              dense: true,
            }}
          >
            <MenuItem
              onClick={() => {
                resetSelectedHolders();
              }}
            >
              <ListItemIcon>
                {listStatus === "只選最新一個月" ? (
                  <Check />
                ) : (
                  <div style={{ width: "36px" }}></div>
                )}
              </ListItemIcon>
              只選最新一個月
            </MenuItem>
            <MenuItem
              onClick={() => {
                toggleSelectAll(true);
              }}
            >
              {listStatus === "全選" ? (
                <ListItemIcon>
                  <Check />
                </ListItemIcon>
              ) : (
                <div style={{ width: "36px" }}></div> // 空的 div 佔據相同的寬度
              )}
              全選
            </MenuItem>

            <MenuItem
              onClick={() => {
                toggleSelectAll(false);
              }}
            >
              <ListItemIcon>
                {listStatus === "全不選" ? (
                  <Check />
                ) : (
                  <div style={{ width: "36px" }}></div>
                )}
              </ListItemIcon>
              全不選
            </MenuItem>
          </Menu>
        </div>
        <Divider />
        <Box
          sx={{
            position: "relative",
          }}
        >
          <List
            sx={{
              width: "100%",
              bgcolor: "background.paper",
              height: 300,
              overflowY: "scroll",
              backgroundColor: theme.palette.background.paper,
            }}
          >
            {Array.from(uniqueHolderNames).map((value, index: number) => {
              const labelId = `checkbox-list-label-${value}`;
              return (
                <ListItem
                  key={`${value}-${index}`}
                  disablePadding
                  sx={{
                    color: (): string => {
                      return checkedHolders.indexOf(value as string) !== -1
                        ? theme.palette.primary.main
                        : "lightgrey";
                    },
                  }}
                >
                  <ListItemButton
                    role={undefined}
                    onClick={() => handleListItemClick(value)}
                    dense
                    sx={{
                      textAlign: "left",
                    }}
                  >
                    <ListItemIcon color="primary">
                      <Checkbox
                        icon={<RadioButtonUnchecked />}
                        checkedIcon={<FiberManualRecord />}
                        edge="start"
                        tabIndex={-1}
                        disableRipple
                        checked={checkedHolders.indexOf(value as string) !== -1}
                        sx={{
                          paddingY: 0,
                          transform: "scale(0.8)",
                          "&.MuiCheckbox-root": {
                            color:
                              checkedHolders.indexOf(value as string) === -1
                                ? "lightgrey"
                                : getListCheckboxColor(index),
                          },
                          "&.Mui-checked": {
                            color: getListCheckboxColor(index),
                          },
                        }}
                        inputProps={{ "aria-labelledby": labelId }}
                      />
                    </ListItemIcon>
                    <ListItemText id={labelId} primary={`${value}`} />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Box>
    </>
  );
};

export default DirectorList;
