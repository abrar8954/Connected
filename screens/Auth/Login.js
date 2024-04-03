import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import React, { useState, useEffect } from 'react';
import auth from '@react-native-firebase/auth';
import { useDispatch, useSelector } from 'react-redux';
import OtpInput from '../../components/Auth/OtpInput';
import PhoneInput from '../../components/Auth/PhoneInput';
import { setLoginFlowComplete, setUser } from '../../redux/slices/auth';
import firestore from '@react-native-firebase/firestore';
import { Colors } from '../../utils/colors';
import messaging from '@react-native-firebase/messaging';
import SplashScreen from 'react-native-splash-screen';

const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [code, setCode] = useState('');
  const [confirm, setConfirm] = useState(null);
  const [numberFlag, setNumberFlag] = useState(false);
  const [countryCode, setCountryCode] = useState({
    name: 'Pakistan',
    dial_code: '+92',
    code: 'PK',
    emoji: '🇵🇰',
  });
  const [phone, setPhone] = useState('');

  // const user = useSelector(state => state.auth.user);
  const user = auth().currentUser;
  const dispatch = useDispatch();

  async function signIn(resend) {
    if (phone === '') {
      return;
    }
    setIsLoading(true);

    // console.log('Phone number', phone, ' Emoji ', countryCode.emoji);
    const phoneNumber = countryCode.dial_code + phone;
    console.log(phoneNumber);
    try {
      const confirmation = await auth().signInWithPhoneNumber(
        phoneNumber,
        (resend = false),
      )

      // .then(() => {

      //   messaging().getToken().then(token => {
      //     console.log(token);

      //     const reqObj = {
      //       uid: auth().currentUser.uid,
      //       phoneNumber: auth().currentUser.phoneNumber,
      //       token: token
      //     };

      //     firestore().collection("allUsers")
      //       .doc(auth().currentUser.uid)
      //       .set(reqObj).then(
      //         () => {

      //           console.log('Set PersonalInf Successful!');
      //         })
      //     console.log('Added Token!');

      //   });

      //   console.log('Confirmation ', confirmation);
      //   setNumberFlag(true);
      //   setConfirm(confirmation);

      // });

      // console.log('Confirmation ', confirmation);
      setNumberFlag(true);
      setConfirm(confirmation);
    } catch (error) {
      Alert.alert('Error:', error.message);
      console.log('Error: ', error);
    } finally {

      console.log('finally');
      setIsLoading(false);
    }
  }

  async function confirmVerificationCode(code) {
    // console.log('OTP Function ', code);
    if (code === '') return;
    setIsLoading(true);
    try {
      await confirm.confirm(code);
      setConfirm(null);
      const user = auth().currentUser;
      // console.log('pop', user);

      const userObj = {
        uid: user.uid,
        displayName: user.displayName,
        phoneNumber: user.phoneNumber,
        profilePhoto: user.profilePhoto,
      };
      dispatch(setUser(userObj));
      if (user.displayName !== null) {
        dispatch(setLoginFlowComplete(true));
      }

      messaging().getToken().then(token => {
        // console.log(token);

        const reqObj = {
          uid: auth().currentUser.uid,
          phoneNumber: auth().currentUser.phoneNumber,
          token: token
        };

        firestore().collection("allUsers")
          .doc(auth().currentUser.uid).get()
          .then((snapshot) => {
            if (!snapshot.exists) {
              // Handle the case where the document doesn't exist
              firestore().collection("allUsers")
                .doc(auth().currentUser.uid)
                .set(reqObj).then(
                  () => {

                    console.log('Set PersonalInf Successful!');
                    console.log('Added Token!');
                  })
            } else {

              firestore().collection("allUsers")
                .doc(auth().currentUser.uid)
                .update(reqObj).then(
                  () => {

                    console.log('Updated PersonalInf Successful in Login Screen!');
                    console.log('Added Token Update!');
                  })
            }
          })
          .catch((error) => {
            // Handle any errors that occurred during the get request
            console.error("Error getting document:", error);
          });



      });

      console.log('OTP Success');
    } catch (error) {
      console.log('OTP Error: ', error);
      Alert.alert('Invalid code', 'Please enter the correct code!');
    } finally {
      setIsLoading(false);
    }
  }
  const handleOptionSelect = item => {
    setCountryCode(item);
  };

  const handleCountryCodeInput = input => {
    const value = '+' + input;
    const findOption = options.find(item => item.dial_code === value);
    if (findOption) {
      setCountryCode(findOption);
    } else {
      setCountryCode({ dial_code: value });
    }
  };

  useEffect(() => {
    console.log(user, ' uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuserrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrr');
    if (!user) {
      setTimeout(() => {
        SplashScreen.hide();
      }, 1000)
    }
  }, [])

  return (
    <View style={styles.container}>
      <Text style={styles.headingTextStyle}>Verify your phone number</Text>
      <Text style={styles.secondaryTextStyle}>
        Connected will need to verify your phone number
      </Text>
      {numberFlag ? (
        <OtpInput
          code={code}
          setCode={setCode}
          signIn={signIn}
          confirmVerificationCode={confirmVerificationCode}
          isLoading={isLoading}
        />
      ) : (
        <PhoneInput
          countryCode={countryCode}
          handleOptionSelect={handleOptionSelect}
          phone={phone}
          setPhone={setPhone}
          handleCountryCodeInput={handleCountryCodeInput}
          signIn={signIn}
          isLoading={isLoading}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  phoneInputContainer: {
    display: 'flex',
    width: 300,
    flexDirection: 'row',
    position: 'relative',
    columnGap: 10,
  },
  headingTextStyle: {
    fontSize: 20,
    textAlign: 'center',
    fontWeight: '500',
    marginVertical: 20,
    color: Colors.secondary,
  },
  inputStyle: {
    borderWidth: 1,
    borderColor: 'black',
    width: '72%',
    fontSize: 20,
    marginVertical: 20,
    color: 'black',
    alignContent: 'center',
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
  },
  inputStyleOTPCode: {
    borderWidth: 1,
    borderColor: 'black',
    width: '80%',
    fontSize: 20,
    marginVertical: 20,
    color: 'black',
  },
  secondaryTextStyle: {
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 10,
    color: 'black',
  },
});

export default Login;
