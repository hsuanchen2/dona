import { useMemo, useState } from "react";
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
  Card,
  Modal,
  Typography,
  IconButton,
} from "@mui/material";
import useMediaQuery from "@mui/material/useMediaQuery";
import {
  ArrowDropDown,
  FiberManualRecord,
  RadioButtonUnchecked,
  Check,
  Close,
} from "@mui/icons-material";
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

interface DirectorListWithModalProps extends DirectorListProps {
  modalOpen: boolean;
  onModalClose: () => void;
}

// 1. 選項選單組件
const DirectorListMenu = ({
  listStatus,
  toggleSelectAll,
  resetSelectedHolders,
}: Pick<
  DirectorListProps,
  "listStatus" | "toggleSelectAll" | "resetSelectedHolders"
>) => {
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => setAnchorEl(null);
  const open = Boolean(anchorEl);

  const menuItems = [
    {
      label: "只選最新一個月",
      action: () => {
        resetSelectedHolders();
        handleClose();
      },
      isSelected: listStatus === "只選最新一個月",
    },
    {
      label: "全選",
      action: () => {
        toggleSelectAll(true);
        handleClose();
      },
      isSelected: listStatus === "全選",
    },
    {
      label: "全不選",
      action: () => {
        toggleSelectAll(false);
        handleClose();
      },
      isSelected: listStatus === "全不選",
    },
  ];

  return (
    <Box sx={{ padding: 1 }}>
      <Button
        fullWidth
        variant="outlined"
        onClick={handleClick}
        endIcon={<ArrowDropDown />}
        sx={{
          paddingY: 0.2,
          borderRadius: 4,
          color: theme.palette.secondary.light,
        }}
      >
        {listStatus}
      </Button>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        MenuListProps={{
          sx: {
            width: anchorEl?.offsetWidth,
            boxShadow: theme.shadows[1],
            border: "1px solid lightgrey",
          },
          dense: true,
        }}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "left",
        }}
      >
        {menuItems.map(({ label, action, isSelected }) => (
          <MenuItem key={label} onClick={action}>
            <ListItemIcon>
              {isSelected ? <Check /> : <Box sx={{ width: 36 }} />}
            </ListItemIcon>
            {label}
          </MenuItem>
        ))}
      </Menu>
    </Box>
  );
};

// 2. 董監列表組件
const DirectorCheckboxList = ({
  uniqueHolderNames,
  checkedHolders,
  handleListItemClick,
  legendColors,
}: Pick<
  DirectorListProps,
  | "uniqueHolderNames"
  | "checkedHolders"
  | "handleListItemClick"
  | "legendColors"
>) => {
  const theme = useTheme();

  const getCheckboxColor = (index: number): string => {
    return legendColors[index % legendColors.length];
  };

  return (
    <List
      sx={{
        overflowY: "auto",
        flexGrow: 1,
        backgroundColor: theme.palette.background.paper,
        minHeight: 0, // 重要：讓 flex item 可以縮小以顯示捲動軸
        padding: 0, // 移除預設 padding 以節省空間
      }}
    >
      {Array.from(uniqueHolderNames).map((name, index) => {
        const isChecked = checkedHolders.includes(name);
        const labelId = `checkbox-list-label-${name}`;

        return (
          <ListItem key={`${name}-${index}`} disablePadding>
            <ListItemButton onClick={() => handleListItemClick(name)} dense>
              <ListItemIcon>
                <Checkbox
                  icon={<RadioButtonUnchecked />}
                  checkedIcon={<FiberManualRecord />}
                  checked={isChecked}
                  sx={{
                    paddingY: 0,
                    transform: "scale(0.8)",
                    "&.MuiCheckbox-root": {
                      color: isChecked ? getCheckboxColor(index) : "lightgrey",
                    },
                    "&.Mui-checked": {
                      color: getCheckboxColor(index),
                    },
                  }}
                  inputProps={{ "aria-labelledby": labelId }}
                />
              </ListItemIcon>
              <ListItemText
                id={labelId}
                primary={name}
                sx={{
                  color: isChecked
                    ? theme.palette.text.primary
                    : theme.palette.text.disabled,
                }}
              />
            </ListItemButton>
          </ListItem>
        );
      })}
    </List>
  );
};

// 3. 基礎卡片組件
const DirectorListCard = (props: DirectorListProps) => {
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === "dark";

  return (
    <Card
      sx={{
        display: "flex",
        flexDirection: "column",
        borderRadius: 4,
        width: {
          lg: "300px",
          md: "auto",
        },
        height: "100%",
        boxShadow: theme.shadows[1],
        backgroundColor: theme.palette.background.paper,
        border: isDarkMode ? "1px solid #5b5c5d" : null,
        overflow: "hidden", // 確保內容不會溢出
      }}
    >
      <DirectorListMenu
        listStatus={props.listStatus}
        toggleSelectAll={props.toggleSelectAll}
        resetSelectedHolders={props.resetSelectedHolders}
      />
      <Divider />
      <Box
        sx={{
          flexGrow: 1, // 讓這個區域占用剩餘空間
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          minHeight: 0,
        }}
      >
        <DirectorCheckboxList
          uniqueHolderNames={props.uniqueHolderNames}
          checkedHolders={props.checkedHolders}
          handleListItemClick={props.handleListItemClick}
          legendColors={props.legendColors}
        />
      </Box>
    </Card>
  );
};

// 4. Modal 組件
const DirectorListModal = ({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) => (
  <Modal open={open} onClose={onClose}>
    <Box
      sx={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: { xs: "90%", sm: 450 },
        height: "60vh", // 設定固定高度而不是 maxHeight
        bgcolor: "background.paper",
        boxShadow: 24,
        borderRadius: 2,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          paddingY: 0.5,
          paddingLeft: 3,
          borderBottom: "1px solid",
          borderColor: "divider",
          flexShrink: 0, // 防止標題區域被壓縮
        }}
      >
        <Typography variant="subtitle1">選擇董監</Typography>
        <IconButton onClick={onClose}>
          <Close />
        </IconButton>
      </Box>
      <Box
        sx={{
          p: 1,
          flexGrow: 1,
          overflow: "hidden", // 讓子元素處理捲動
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </Box>
    </Box>
  </Modal>
);

// 5. 主要響應式組件
export const DirectorListWithModal = (props: DirectorListWithModalProps) => {
  const theme = useTheme();
  const isAboveLg = useMediaQuery(theme.breakpoints.up("lg"));
  const modalOpen = props.modalOpen;
  const closeModal = props.onModalClose;

  if (isAboveLg) return <DirectorListCard {...props} />;

  return (
    <DirectorListModal open={modalOpen} onClose={closeModal}>
      <DirectorListCard {...props} />
    </DirectorListModal>
  );
};

export default DirectorListWithModal;
