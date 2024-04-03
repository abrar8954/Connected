import {
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import React from 'react';
import CustomDropdown from './CustomDropdown';
import options from '../../utils/countryCodes.json';
import ButtonV1 from '../ButtonV1';

const PhoneInput = ({
  countryCode,
  phone,
  setPhone,
  handleOptionSelect,
  handleCountryCodeInput,
  signIn,
  isLoading,
}) => {
  return (
    <View style={{display: 'flex', width: '100%', alignItems: 'center'}}>
      <CustomDropdown
        options={options}
        countryCode={countryCode}
        onSelect={handleOptionSelect}
      />
      <View style={styles.phoneInputContainer}>
        <Text
          style={{
            color: 'black',
            position: 'absolute',
            top: 31,
            left: 5,
            fontSize: 20,
          }}>
          +
        </Text>
        <TextInput
          placeholderTextColor="#333"
          style={styles.inputStyleCountryCode}
          placeholder=""
          value={countryCode.dial_code.slice(1)}
          keyboardType="numeric"
          onChangeText={input => {
            handleCountryCodeInput(input);
          }}
        />
        <TextInput
          placeholderTextColor="#333"
          style={styles.inputStyle}
          placeholder="phone number"
          value={phone}
          keyboardType="numeric"
          onChangeText={input => {
            setPhone(input);
          }}
        />
      </View>
      <ButtonV1
        isLoading={isLoading}
        disabled={phone === '' || !countryCode.emoji}
        onPress={signIn}>
        Next
      </ButtonV1>
    </View>
  );
};

export default PhoneInput;

const styles = StyleSheet.create({
  phoneInputContainer: {
    display: 'flex',
    width: 300,

    flexDirection: 'row',
    position: 'relative',
    columnGap: 10,
  },
  inputStyle: {
    borderWidth: 1,
    borderColor: 'black',
    width: '72%',
    fontSize: 20,
    marginVertical: 20,
    color: 'black',
    alignContent: 'center',
    borderRadius: 2,
  },
  inputStyleCountryCode: {
    borderWidth: 1,
    borderColor: 'black',
    width: '25%',
    fontSize: 20,
    marginVertical: 20,
    color: 'black',
    alignContent: 'center',
    paddingLeft: 30,
    borderRadius: 2,
  },
});
