import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useState} from 'react';
import ExpandedImage from '../../components/ExpandedImage';
import auth from '@react-native-firebase/auth';
import {useSelector} from 'react-redux';

const Main = ({navigation}) => {
  const [isModalVisible, setModalVisible] = useState(false);
  const user = useSelector(state => state.auth.user);
  const userPhotoURL = auth().currentUser.photoURL
    ? {uri: auth().currentUser.photoURL}
    : require('../../assets/profile-avatar.png');

  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  return (
    <View>
      <TouchableOpacity
        style={{
          flexDirection: 'row',
          paddingHorizontal: 10,
          paddingTop: 20,
          gap: 20,
        }}
        onPress={() => navigation.navigate('Profile')}>
        <TouchableOpacity onPress={toggleModal}>
          <Image style={styles.imageStyle} source={userPhotoURL} />
        </TouchableOpacity>
        <View>
          <Text style={styles.nameText}>{auth().currentUser.displayName}</Text>
          <Text style={[styles.nameText, {fontSize: 16}]}>Hey there!</Text>
        </View>
      </TouchableOpacity>
      <ExpandedImage
        isModalVisible={isModalVisible}
        toggleModal={toggleModal}
        image={{uri: auth().currentUser.photoURL}}
      />
    </View>
  );
};

export default Main;

const styles = StyleSheet.create({
  imageStyle: {
    height: 80,
    width: 80,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: 'black',
  },
  nameText: {
    fontSize: 22,
    color: 'black',
  },
});
