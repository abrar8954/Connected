import React, { useState, useEffect } from 'react';
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import ExpandedImage from './ExpandedImage';
import auth from '@react-native-firebase/auth';
import { firebase } from '@react-native-firebase/database';

const ChatButton = ({ chat, navigation, isShowTime }) => {
  const [isModalVisible, setModalVisible] = useState(false);
  const [msgData, setMsgData] = useState([]);
  // const lastMessage = chat.messages[chat.messages.length - 1];

  // const truncatedMessage =
  //   lastMessage.message.length > 30
  //     ? lastMessage.message.substring(0, 27) + '...'
  //     : lastMessage.message;
  // console.log(chat, '--chat--');
  const toggleModal = () => {
    setModalVisible(prev => !prev);
  };

  // useEffect(() => {
  //   getMsg();
  // }, [msgData])

  useEffect(() => {
    const fetchData = async () => {
      const messagesData = await getMsg();
      setMsgData(messagesData);
    };

    fetchData();
  }, []);


  const getMsg = async () => {

    // console.log('getMsg');

    // console.log('auth().currentUser.phoneNumber: ', auth().currentUser.phoneNumber);
    // console.log('participant.id: ', chat.authId);

    const snapshot = await firebase
      .app()
      .database('https://connectedapp-2d030-default-rtdb.asia-southeast1.firebasedatabase.app/')
      .ref(`/usersChats/${auth().currentUser.phoneNumber}/${auth().currentUser.phoneNumber + chat.authId}`)
      .orderByChild('createdAt')
      .limitToLast(1)
      .once('value');

    const messagesData = [];

    snapshot.forEach((childSnapshot) => {
      const message = {
        id: childSnapshot.key,
        // timestamp: convertTimestampToTime(childSnapshot.val().date),
        ...childSnapshot.val(),
      };
      messagesData.push(message);
    });
    // console.log('messagesData: ', messagesData);
    // setMsgData(messagesData);
    return messagesData;
  }

  const convertTimestampToTime = (timestamp) => {
    const date = new Date(parseInt(timestamp));
    const hours = date.getHours();
    const minutes = date.getMinutes();

    // Convert hours to 12-hour format
    const formattedHours = hours % 12 === 0 ? 12 : hours % 12;

    // Add leading zeros to minutes if needed
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;

    // Determine if it's AM or PM
    const amPm = hours >= 12 ? 'PM' : 'AM';

    return `${formattedHours}:${formattedMinutes} ${amPm}`;
  };

  const getFormattedTime = (createdAt) => {
    // Convert the createdAt prop to a Date object
    const date = new Date(createdAt);

    // Extract hours and minutes
    const hours = date.getHours();
    const minutes = date.getMinutes();

    // Determine whether it's AM or PM
    const amOrPm = hours >= 12 ? 'PM' : 'AM';

    // Convert hours to 12-hour format
    const hours12 = hours % 12 || 12; // Ensure 12:00 AM/PM is displayed correctly

    // Format hours and minutes with AM/PM
    const formattedTime = `${hours12}:${minutes < 10 ? '0' : ''}${minutes} ${amOrPm}`;

    return formattedTime;
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={toggleModal}>
        <Image style={styles.image} source={{ uri: chat.participantImage }} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={() => navigation.navigate('ChatScreen', {
          participant: {
            id: chat.authId,
            participantName: chat.participantName,
            participantImage: chat.participantImage,
            uid: chat.uid,
          }
        })}
        style={styles.touchableMain}>
        <View style={styles.messageContainer}>
          <View style={styles.messageContent}>
            <Text style={styles.participantName}>{chat.participantName}</Text>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={styles.messageText}>
              {/* {msgData[0]?.inputMessage} */}
              {msgData[0]?.text}
            </Text>
          </View>
          {/* {console.log('msgData: ', msgData)} */}
          {/* <Text style={styles.timeText}>{convertTimestampToTime(msgData[0]?.createdAt)}</Text> */}
          {
            isShowTime ?
              <Text style={styles.timeText}>{getFormattedTime(msgData[0]?.createdAt)}</Text>
              : null
          }
        </View>
      </TouchableOpacity>
      <ExpandedImage
        image={{ uri: chat.participantImage }}
        isModalVisible={isModalVisible}
        toggleModal={toggleModal}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: '2%',
    paddingVertical: 10,
    flexDirection: 'row',
  },
  touchableMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 0.25,
    borderColor: '#a3a3a3',
  },
  messageContainer: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginLeft: 10,
  },
  messageContent: {
    flex: 1,
  },
  participantName: {
    color: 'black',
    fontSize: 16,
    fontWeight: '500',
  },
  messageText: {
    color: 'black',
    fontSize: 16,
  },
  timeText: {
    color: 'black',
    fontSize: 12,
    paddingTop: 4,
  },
});

export default ChatButton;
