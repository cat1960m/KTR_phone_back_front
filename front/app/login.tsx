import StyledButton from "@/components/StyledButton";
import StyledTextInput from "@/components/StyledInput";
import React, { useEffect, useState } from "react";
import { Keyboard, StyleSheet, Text, View } from "react-native";
import axios from "axios";
import { router } from "expo-router";
import { URL } from "@/constants/common";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { setToken } from "@/workers/retryManager";

const LoginScreen: React.FC = () => {
  const [email, setEmail] = useState<string>("test@example.com");
  const [emailError, setEmailError] = useState("");
  const [password, setPassword] = useState<string>("123456");
  const [passwordError, setPasswordError] = useState("");
  const [currentToken, setCurrentToken] = useState<string>("");
  const emptyError = "Can not be empty";

  const onPressLogIn = async () => {
    if (!email) {
      setEmailError(emptyError);
    }
    if (!password) {
      setPasswordError(emptyError);
    }

    if (!email || !password) {
      return;
    }
    let result: any;
    try {
      result = await axios.post(`${URL}/login`, { email, password });
      console.log("result", result);
      if (result.data?.token) {
        await AsyncStorage.setItem("token", result.data.token);
        Keyboard.dismiss();
        setToken(result.data.token);
        setCurrentToken(result.data?.token ?? "");
        router.push("/scanner");
        setEmailError("");
        setPasswordError("");
      }
    } catch (err: any) {
      console.log("error catch", err);
      if (err?.response?.data?.errors?.properties) {
        setPasswordError(
          err?.response?.data?.errors?.properties?.password?.errors ?? ""
        );
        setEmailError(
          err?.response?.data?.errors?.properties?.email?.errors ?? ""
        );
      } else {
        setPasswordError(err?.response?.data?.message ?? "Error");
        setEmailError(" ");
      }
    }
  };

  const onPressLogOut = async () => {
    await AsyncStorage.setItem("token", "");
    setToken("");
    setCurrentToken("");
  };

  useEffect(() => {
    if (emailError && email && emailError === emptyError) {
      setEmailError("");
    }
  }, [email, emailError]);

  useEffect(() => {
    if (passwordError && password && passwordError === emptyError) {
      setPasswordError("");
    }
  }, [password, passwordError]);

  useEffect(  () => {
    const getTokenFromStorage = async () => {
      const token = await AsyncStorage.getItem("token");
      setToken(token ?? "");
      setCurrentToken(token ?? "");
    };

    const test = async () => {
      const result = await axios.get(`${URL}/start`);
      console.log("result", result);
    }

    getTokenFromStorage();

    test();
  }, []);

  return (
    <View style={styles.container} testID="home-screen">
      {currentToken && <Text>{`currentToken: ${currentToken ?? ""}`}</Text>}

      {currentToken ? (
        <StyledButton
          label="Log out"
          onPress={onPressLogOut}
          variant="secondary"
        />
      ) : (
        <View style={styles.center}>
          <StyledTextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            error={emailError}
            // style={styles.input}
            testID="email-input"
          />
          <StyledTextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            error={passwordError}
            // style={styles.input}
          />
          <StyledButton
            label="Log in"
            onPress={onPressLogIn}
            variant="secondary"
            testID="login-btn"
          />
        </View>
      )}
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  center: {
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 10,
  },
  input: {
    borderWidth: 2,
    // backgroundColor: "yellow",
    color: "#000000",
  },
  container: {
    marginTop: 20,
  },
});
