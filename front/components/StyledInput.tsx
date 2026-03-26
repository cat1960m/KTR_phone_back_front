import { COLORS } from "@/constants/ui";
import { StyleSheet, Text, TextInput, TextInputProps } from "react-native";

type StyledTextInputProps = TextInputProps & {
  error: string;
};

const StyledTextInput: React.FC<StyledTextInputProps> = ({
  error,
  ...props
}) => {
  const { style: styleOut, ...rest } = props;
  return (
    <>
      <TextInput
        {...rest}
        style={[ error ? style.error : style.normal, style.input]}
        placeholderTextColor={COLORS.PLACEHOLDER}
      />
      {error ? <Text style={style.textError}>{error}</Text> : null}
    </>
  );
};

const style = StyleSheet.create({
  input: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    color: "black", 
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "solid",
    flex: 1,
    fontSize: 20,
    minHeight: 70,
    minWidth: 200,
    marginHorizontal: 10
  },
  error: {
    borderColor: "red", //COLORS.PRIMARY_RED,
    backgroundColor: "#f7dcdcff",
  },
  normal: {
    borderColor: "gray", //COLORS.PRIMARY_BORDER,
    backgroundColor: "white",
  },
  textError: {
    color: "red",
     
  },
});

export default StyledTextInput;
