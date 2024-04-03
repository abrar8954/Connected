import React, {useState, useRef, useEffect} from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  Text,
  TouchableOpacity,
} from 'react-native';
import ButtonV1 from '../ButtonV1';
import {Colors} from '../../utils/colors';

const OtpInput = ({
  length = 6,
  code,
  setCode,
  signIn,
  confirmVerificationCode,
  isLoading,
}) => {
  const [otp, setOtp] = useState(Array(6).fill(''));
  const inputRefs = Array(length)
    .fill(0)
    .map((_, i) => useRef(null));

  const handleChange = (value, index) => {
    if (isNaN(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    const newCode = newOtp.join('');
    console.log(newCode, '-----------1-----------');
    setCode(newCode);
    console.log(code, '-------------2---------');

    if (value && index < length - 1) {
      inputRefs[index + 1].current.focus();
    } else if (!value && index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  const handleBackspace = index => {
    const newOtp = [...otp];
    newOtp[index] = '';
    setOtp(newOtp);

    if (index > 0) {
      inputRefs[index - 1].current.focus();
    }
  };

  useEffect(() => {
    let interval;
    if (timer > 0 && timer <= 59) {
      interval = setInterval(() => {
        setTimer(prevTimer => prevTimer - 1);
      }, 1000);
    } else if (timer === 0) {
      clearInterval(interval);
    }

    return () => {
      clearInterval(interval);
    };
  }, [timer]);
  const [timer, setTimer] = useState(59);

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        {otp.map((digit, index) => (
          <TextInput
            key={index}
            ref={inputRefs[index]}
            style={styles.input}
            value={digit}
            onChangeText={value => handleChange(value, index)}
            onKeyPress={({nativeEvent}) => {
              if (nativeEvent.key === 'Backspace') {
                handleBackspace(index);
              }
            }}
            keyboardType="numeric"
            maxLength={1}
          />
        ))}
      </View>
      <Text style={{color: '#333', fontSize: 16, marginTop: 10}}>
        Enter 6 digit code
      </Text>
      <TouchableOpacity
        style={styles.resendButton}
        onPress={() => {
          signIn(true);
          setTimer(59);
        }}
        disabled={timer > 0}>
        <Text style={styles.resendButtonText}>Didn't receive a code?</Text>
      </TouchableOpacity>
      {timer > 0 && (
        <Text style={styles.timerText}>{`You may request a new code in 00:${
          timer < 10 ? `0${timer}` : timer
        }`}</Text>
      )}
      <ButtonV1
        isLoading={isLoading}
        disabled={code.length < 6}
        onPress={() => {
          confirmVerificationCode(code);
        }}>
        Done
      </ButtonV1>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    width: '100%',
  },
  inputContainer: {
    flexDirection: 'row',
    width: '70%',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  input: {
    width: 40,
    height: 60,
    borderBottomWidth: 1,
    borderColor: '#000',
    fontSize: 20,
    textAlign: 'center',
    color: '#000',
  },
  timerText: {
    color: '#333',
    fontSize: 16,
    marginTop: 5,
    fontWeight: '500',
  },
  resendButton: {
    marginTop: 10,
    padding: 0,
  },
  resendButtonText: {
    color: Colors.secondary,
    fontSize: 16,
    fontWeight: '500',
  },
});

export default OtpInput;
