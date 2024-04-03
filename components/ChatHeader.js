import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import IconIon from 'react-native-vector-icons/Ionicons';
import FAIcon from 'react-native-vector-icons/FontAwesome';
import SLIcon from 'react-native-vector-icons/SimpleLineIcons';
import Call from './Call';
import { Colors } from '../utils/colors';
import { Icon } from '@rneui/themed';
// import { useNavigation } from '@react-navigation/native';

const ChatHeader = ({ navigation, participant, setType, createCall, setCallType, callType, startForegroundService, headerStage, setHeaderStage, setSelectedChatId, setChatIds, setPushIds, chatIds, onPress }) => {
  const { participantName, participantImage } = participant;
  const [callActive, setCallActive] = useState(false); // State to manage call active/inactive

  // const navigation = useNavigation();

  const handleCallPress = () => {
    setCallActive(!callActive); // Set call active when the call button is pressed
  };

  return (
    <View style={styles.container}>
      {
        headerStage === 1 ?
          <>
            <View style={styles.containerLeft}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <IconIon name="arrow-back" size={30} color="#fff" />
              </TouchableOpacity>
              <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 10,
              }}>
                <Image style={styles.imageStyle} source={{ uri: participantImage }} />
                <Text style={styles.nameText}>{participantName}</Text>
              </View>
            </View>
            <View style={styles.containerRight}>
              <TouchableOpacity onPress={() => {
                // setCallType('Video')
                callType.current = 'Video'
                setType('OUTGOING_CALL')
                createCall();
              }}>
                <FAIcon name="video-camera" size={24} color="#fff" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => {
                // setCallType('Voice')
                callType.current = 'Voice'
                setType('OUTGOING_CALL')
                createCall();

                // startForegroundService()
                // handleCallPress()

              }}>
                <FAIcon style={{ paddingTop: 2 }} name="phone" size={24} color="#fff" />
              </TouchableOpacity>
              <SLIcon name="options-vertical" size={20} color={'#fff'} />
            </View>
            <Call
              name={participantName}
              image={participantImage}
              isModalVisible={callActive}
              handleCallPress={handleCallPress}
            />
          </>
          :
          <>
            <View style={styles.containerLeft}>
              <TouchableOpacity onPress={() => {

                setSelectedChatId('')
                setPushIds(new Set(''));
                setChatIds(new Set(''));
                setHeaderStage(1)
              }}>
                <IconIon name="arrow-back" size={30} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.nameText}>{1 + chatIds.size}</Text>
            </View>
            <View style={styles.containerRight}>
              <TouchableOpacity onPress={() => {
                // setCallType('Video')
                callType.current = 'Video'
                setType('OUTGOING_CALL')
                createCall();
              }}>
                <Icon name="triangle-left" size={30} color="#fff" type='entypo' />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => {
                // setCallType('Voice')
                callType.current = 'Voice'
                setType('OUTGOING_CALL')
                createCall();

                // startForegroundService()
                // handleCallPress()

              }}>
                <Icon name="star" size={24} color="#fff" type='entypo' />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => {
                onPress()
              }}>
                <Icon name="delete" size={24} color="#fff" type='material-icons' />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => {
                // setCallType('Video')
                callType.current = 'Video'
                setType('OUTGOING_CALL')
                createCall();
              }}>
                <Icon name="triangle-right" size={30} color="#fff" type='entypo' />
              </TouchableOpacity>

              <SLIcon name="options-vertical" size={20} color={'#fff'} />
            </View>

          </>
      }



    </View >
  );
};

export default ChatHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 75,
    paddingHorizontal: '2%',
    backgroundColor: Colors.primary,
  },
  containerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 25,
  },
  containerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  nameText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
  imageStyle: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  callComponent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    padding: 16,
    borderTopWidth: 1,
    borderColor: '#ccc',
  },
  calleeName: {
    fontSize: 18,
    fontWeight: '500',
    marginBottom: 8,
  },
  callButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  acceptButton: {
    backgroundColor: 'green',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  rejectButton: {
    backgroundColor: 'red',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});
