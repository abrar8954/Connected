import { StyleSheet, Text, View, TextInput } from 'react-native';
import React, { useState } from 'react';
import auth from '@react-native-firebase/auth';
import ButtonV1 from '../../components/ButtonV1';
import { baseUrl } from '../../utils/api';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';

const Authenticated = () => {
  const [name, setName] = useState('');
  const navigation = useNavigation();

  const updateName = async () => {
    if (name === '') return;
    const user = auth().currentUser;

    try {
      await user.updateProfile({ displayName: name,});

      const reqObj = {
        uid: user.uid,
        displayName: name,
        phoneNumber: user.phoneNumber,
      };

      // console.log(reqObj);

      // const api = `${baseUrl}users`;
      // const response = await axios.post(api, reqObj);
      // console.log(response);

      console.log('Display name and user data updated successfully');
      navigation.navigate('Profile Picture');
      // navigation.replace('Profile Picture');
    } catch (error) {
      console.error('Error updating display name and user data:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.headingTextStyle}>Enter your name</Text>
      <TextInput
        style={styles.inputStyle}
        placeholder="John Doe"
        onChangeText={setName}
        value={name}
        placeholderTextColor="#bfbfbf"
      />
      <ButtonV1
        disabled={name === ''}
        onPress={() => {
          updateName();
        }}>
        Next
      </ButtonV1>
    </View>
  );
};

export default Authenticated;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  inputStyle: {
    borderWidth: 1,
    borderColor: 'black',
    width: '80%',
    fontSize: 20,
    marginVertical: 20,
    color: 'black',
  },
  headingTextStyle: {
    fontSize: 22,
    textAlign: 'center',
    fontWeight: '500',
    marginVertical: 20,
    color: 'black',
  },
  secondaryTextStyle: {
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 10,
    color: 'black',
  },
  buttonStyle: {
    marginTop: 25,
    borderWidth: 1,
    paddingVertical: 10,
    borderColor: 'black',
    width: '30%',
    borderRadius: 50,
  },
  buttonTextStyle: {
    fontSize: 18,
    textAlign: 'center',
    color: 'black',
  },
});
