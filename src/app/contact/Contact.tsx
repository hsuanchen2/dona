"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ContactForm } from "@/types/contactForm/ContactForm";
import { submitContactForm } from "@/services/contact/contact";
import { useTheme } from "@/hooks/global/useTheme";
import {
  Box,
  TextField,
  Button,
  Typography,
  Container,
  Card,
  Snackbar,
  Alert,
  CircularProgress,
} from "@mui/material";

export default function ContactUs() {
  const { theme } = useTheme();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    defaultValues: {
      nickname: "",
      email: "",
      content: "",
    },
  });
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success" as "success" | "error",
  });

  const onSubmit = async (formData: ContactForm) => {
    try {
      const response = await submitContactForm(formData);

      if (!response.ok) throw new Error("提交失敗");

      setSnackbar({
        open: true,
        message: "感謝您的回饋！我們已收到您的訊息。",
        severity: "success",
      });
    } catch (error) {
      console.error("提交錯誤:", error);
      setSnackbar({
        open: true,
        message: "提交失敗，請稍後再試。",
        severity: "error",
      });
    } finally {
      reset();
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Card
        elevation={3}
        sx={{
          padding: 4,
          boxShadow: theme.shadows[1],
          borderRadius: 4,
        }}
      >
        <Typography
          sx={{
            color: theme.palette.text.primary,
            fontWeight: "bold",
          }}
          variant="h5"
          component="h1"
          gutterBottom
          align="center"
        >
          聯絡我們
        </Typography>
        <Typography variant="body1" color="text.secondary" align="center">
          我們很需要你的意見 🤚
        </Typography>

        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <TextField
            fullWidth
            label="暱稱"
            {...register("nickname", {
              setValueAs: (value: string) => value.trim(),
            })}
            margin="normal"
            variant="standard"
            helperText="選填"
          />

          <TextField
            fullWidth
            label="Email"
            type="email"
            {...register("email", {
              setValueAs: (value: string) => value.trim(),
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: "請輸入有效的 email 格式",
              },
            })}
            margin="normal"
            variant="standard"
            error={!!errors.email}
            helperText={errors.email?.message || "選填"}
          />

          <TextField
            fullWidth
            label="回饋內容"
            {...register("content", {
              required: "必填",
              setValueAs: (value: string) => value.trim(),
            })}
            margin="normal"
            variant="outlined"
            multiline
            rows={4}
            error={!!errors.content}
            helperText={errors.content?.message || "請輸入您的回饋內容"}
          />

          <Box sx={{ mt: 3, display: "flex", justifyContent: "center" }}>
            <Button
              type="submit"
              variant="outlined"
              size="large"
              disabled={isSubmitting}
              sx={{ minWidth: 120, color: theme.palette.text.primary }}
            >
              {isSubmitting ? (
                <CircularProgress size={24} color="inherit" />
              ) : (
                "送出"
              )}
            </Button>
          </Box>
        </Box>
      </Card>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
