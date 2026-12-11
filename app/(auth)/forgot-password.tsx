import { useState } from "react";
import { Alert, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { YStack } from "tamagui";
import { CButton, Paragraph } from "components/common";
import CInput from "components/common/input";
import api from "lib/services/AxiosServices";
import { getErrorMessage } from "utils";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(requestCode: boolean) {
    if (busy) return;
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setMessage("Enter your account email.");
    if (!requestCode) {
      if (!/^[a-f0-9]{12}$/i.test(code.trim())) return setMessage("Enter the 12-character code from your email.");
      if (password.length < 12) return setMessage("Use at least 12 characters for your new password.");
      if (password !== confirmation) return setMessage("The passwords must match.");
    }
    setMessage("");
    setBusy(true);
    try {
      if (requestCode) {
        await api.post("/auth/password-reset/request", { email: email.trim() });
        setSent(true);
        setMessage("If your account is eligible, a code will arrive by email. Check your spam folder too.");
      } else {
        await api.post("/auth/password-reset/confirm", { email: email.trim(), code: code.trim(), newPassword: password });
        router.replace("/(auth)");
        Alert.alert("Password updated", "Sign in with your new password.");
      }
    } catch (error) {
      setMessage(getErrorMessage(error, "") || "Unable to complete your request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 20 }}>
      <YStack gap="3">
        <CInput label="Account email" value={email} onChangeText={setEmail} disabled={sent || busy}
          autoCapitalize="none" autoCorrect={false} keyboardType="email-address" />
        {sent && <>
          <CInput label="Email reset code" autoCapitalize="characters" autoCorrect={false} value={code} onChangeText={setCode} />
          <CInput label="New password (at least 12 characters)" secureTextEntry value={password} onChangeText={setPassword} />
          <CInput label="Confirm new password" secureTextEntry value={confirmation} onChangeText={setConfirmation} />
        </>}
        {message ? <Paragraph accessibilityLiveRegion="polite">{message}</Paragraph> : null}
        <CButton text={busy ? "Please wait…" : sent ? "Reset password" : "Email me a code"} disabled={busy} onPress={() => void submit(!sent)} />
        {sent && <>
          <CButton text="Resend code" disabled={busy} onPress={() => void submit(true)} />
          <CButton text="Use another email" disabled={busy} onPress={() => {
            setSent(false); setCode(""); setPassword(""); setConfirmation(""); setMessage("");
          }} />
        </>}
      </YStack>
    </ScrollView>
  );
}
