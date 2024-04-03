import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import storage from '@react-native-firebase/storage';
import { baseUrl } from '../utils/api';
import axios from 'axios';

const UploadImageModule = ({ uploadHandler }) => {
  const [image, setImage] = useState(null);
  useEffect(() => {
    if (auth().currentUser.photoURL) {
      setImage({ uri: auth().currentUser.photoURL });
    }
  }, []);

  const uploadImage = async img => {
    const { uri } = img;
    const filename = uri.substring(uri.lastIndexOf('/') + 1);
    const uploadUri = Platform.select({
      android: uri,
      ios: uri.replace('file://', ''),
    });
    try {
      const task = storage().ref(filename).putFile(uploadUri);
      await task;
      const downloadURL = await storage().ref(filename).getDownloadURL();

      const user = auth().currentUser;

      const updateFirebase = await user.updateProfile({ photoURL: downloadURL });

      // const reqObj = {
      //   photoURL: downloadURL,
      // };
      // const api = `${baseUrl}users/${user.uid}`;
      // const response = await axios.patch(api, reqObj);
      // console.log(response);
      // console.log(reqObj);


      // messaging().getToken().then(token => {
      //   console.log(token);

      const reqObj = {
        photoURL: downloadURL,
        displayName: user.displayName,
      };

      firestore().collection("allUsers")
        .doc(auth().currentUser.uid)
        .update(reqObj).then(
          () => {

            console.log('Updated PersonalInf Successful!');
          })


      // });


      // messaging().getToken().then(token => {
      //   console.log(token);

      //   const reqObj = {
      //     photoURL: downloadURL,
      //     uid: user.uid,
      //     displayName: user.displayName,
      //     phoneNumber: user.phoneNumber,
      //     token: token
      //   };

      //   firestore().collection("allUsers")
      //     .doc(auth().currentUser.uid)
      //     .set(reqObj).then(
      //       () => {

      //         console.log('upload PersonalInf Successful!');
      //       })
      //   console.log('Added Token!');

      // });

      console.log('Display picture updated successfully ');
      Alert.alert('Success!', 'Your photo has been updated');
      return updateFirebase;
    } catch (e) {
      console.error(e);
    }


  };

  const selectImage = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo' });
    const img = result.assets?.map(img => {
      return img;
    });
    setImage(img[0]);
    await uploadImage(img[0]);
    uploadHandler && uploadHandler();
  };

  return (
    <View style={styles.imageContainer}>
      {image !== null ? (
        <Image source={{ uri: image.uri }} style={styles.imageBox} />
      ) : (
        <Image
          source={require('../assets/profile-avatar.png')}
          style={styles.imageBox}
        />
      )}
      <TouchableOpacity style={styles.selectButton} onPress={selectImage}>
        <Image
          style={styles.selectImage}
          source={require('../assets/camera-icon.png')}
        />
      </TouchableOpacity>
    </View>
  );
};

export default UploadImageModule;

const styles = StyleSheet.create({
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
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: '#121212',
  },
});
