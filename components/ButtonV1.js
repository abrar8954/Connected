import {
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import React from 'react';
import {Colors} from '../utils/colors';

const ButtonV1 = ({onPress, children, disabled, isLoading}) => {
  return (
    <>
      {isLoading ? (
        <ActivityIndicator style={{marginTop: 25}} size="large" color="#000" />
      ) : (
        <TouchableOpacity
          disabled={disabled}
          style={[
            styles.buttonStyle,
            {backgroundColor: Colors.secondary, opacity: disabled ? 0.7 : 1},
          ]}
          onPress={disabled ? null : onPress}>
          <Text style={styles.buttonTextStyle}>{children}</Text>
        </TouchableOpacity>
      )}
    </>
  );
};

export default ButtonV1;

const styles = StyleSheet.create({
  buttonStyle: {
    marginTop: 25,
    paddingVertical: 10,
    backgroundColor: '#000',
    width: '30%',
    borderRadius: 50,
  },
  buttonTextStyle: {
    fontSize: 18,
    textAlign: 'center',
    color: '#fff',
  },
});
