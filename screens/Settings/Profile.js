import React, {useState} from 'react';
import {
  View,
  SafeAreaView,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
  Alert,
  Modal,
  TextInput,
  Button,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import UploadImageModule from '../../components/UploadImageModule';
import Icon from 'react-native-vector-icons/Ionicons';
import {useDispatch, useSelector} from 'react-redux';
import {setUser} from '../../redux/slices/auth';
// import axios from 'axios';
// import {baseUrl} from '../../utils/api';

const Profile = () => {
  const user = useSelector(state => state.auth.user);
  const dispatch = useDispatch();

  const updateName = async name => {
    if (name === '') return;

    console.log(name);

    const user = auth().currentUser;

    // const usersCollection = firestore().collection('users');

    // await usersCollection.doc(user.uid).set(
    //   {
    //     displayName: name,
    //   },
    //   {merge: true},
    // );

    try {
      const response = await user.updateProfile({
        displayName: name,
      });
      console.log('Display name updated successfully ');
      dispatch(setUser({displayName: name}));

      const reqObj = {
        displayName: name,
      };
      // const api = `${baseUrl}users/${user.uid}`;
      // await axios.patch(api, reqObj);

      return response;
    } catch (e) {
      console.error('Error updating display name:', error);
      console.log(e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <UploadImageModule />
      <ProfileButton
        callback={updateName}
        title="Name"
        content={user.displayName}
      />
    </SafeAreaView>
  );
};

const ProfileButton = ({title, content, callback}) => {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [text, onChangeText] = useState(content);
  const keyboardType = title.toLowerCase() === 'phone' ? 'numeric' : 'default';
  return (
    <>
      <TouchableOpacity
        onPress={() => setIsModalVisible(true)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          width: '100%',
          gap: 20,
          paddingHorizontal: '6%',
          marginBottom: 30,
        }}>
        <Icon name="person" color="#888" size={30} />
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            flex: 1,
          }}>
          <View>
            <Text style={{color: 'black', fontSize: 16}}>{title}</Text>
            <Text style={{color: 'black', fontSize: 18}}>{content}</Text>
          </View>
          <Icon name="pencil" color="#888" size={24} />
        </View>
      </TouchableOpacity>
      <Modal
        visible={isModalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsModalVisible(false)}>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={{fontSize: 16, fontWeight: '500', color: 'black'}}>
              Enter your {title.toLowerCase()}
            </Text>
            <TextInput
              value={text}
              style={{borderBottomWidth: 1, color: 'black', fontSize: 16}}
              onChangeText={onChangeText}
              keyboardType={keyboardType}
            />

            <View
              style={{
                flexDirection: 'row',
                marginTop: 10,
                alignSelf: 'flex-end',
                gap: 10,
              }}>
              <TouchableOpacity
                onPress={async () => {
                  await callback(text);
                  setIsModalVisible(false);
                }}>
                <Text style={styles.buttonStyle}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <Text style={styles.buttonStyle}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default Profile;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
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
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0)',
  },
  modalContent: {
    backgroundColor: '#f6f6f6',
    width: '90%',
    padding: 20,
    borderRadius: 10,
    maxHeight: 300,
  },
  buttonStyle: {
    color: 'black',
    borderWidth: 1,
    padding: 5,
    fontSize: 15,
    width: 80,
    textAlign: 'center',
  },
});
