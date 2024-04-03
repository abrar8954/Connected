import React, {useState} from 'react';
import {
  View,
  SafeAreaView,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  Image,
} from 'react-native';
import storage from '@react-native-firebase/storage';
import ButtonV1 from '../../components/ButtonV1';
import auth from '@react-native-firebase/auth';
import {useDispatch} from 'react-redux';
import {setLoginFlowComplete} from '../../redux/slices/auth';
import UploadImageModule from '../../components/UploadImageModule';

const UploadScreen = ({}) => {
  const dispatch = useDispatch();

  const uploadHandler = () => {
    dispatch(setLoginFlowComplete(true));
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.headingTextStyle}>Upload your picture</Text>
      <UploadImageModule uploadHandler={uploadHandler} />

      <ButtonV1
        onPress={() => {
          console.log('log out');
          auth().signOut();
        }}>
        Log out
      </ButtonV1>
    </SafeAreaView>
  );
};

export default UploadScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
  },
  headingTextStyle: {
    fontSize: 22,
    textAlign: 'center',
    fontWeight: '500',
    marginVertical: 20,
    color: 'black',
  },
  selectButton: {
    borderRadius: 5,
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    bottom: 0,
    right: 0,
  },
  selectImage: {
    width: '60%',
    height: '60%',
  },
  buttonText: {
    color: 'black',
    fontSize: 18,
  },
  imageContainer: {
    marginTop: 30,
    marginBottom: 50,
    alignItems: 'center',
    position: 'relative',
  },
  imageBox: {
    width: 300,
    height: 300,
    borderRadius: 150,
    borderWidth: 1,
    borderColor: '#121212',
  },
});
