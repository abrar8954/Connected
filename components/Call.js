import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  Image,
} from 'react-native';
import FAIcon from 'react-native-vector-icons/FontAwesome';
import { RTCView } from 'react-native-webrtc';

const Call = ({ name, image, handleCallPress, isModalVisible, leave, localStream, remoteStream, localMicOn, setLocalStream, toggleMic, localWebcamOn, toggleCamera, switchCamera, }) => {
  const [mic, setMic] = useState(true);
  const [count, setCount] = useState(1);
  const formattedTime = `${String(Math.floor(count / 60)).padStart(2, '0')}:${String(count % 60).padStart(2, '0')}`;


  useEffect(() => {
    const intervalId = setInterval(() => {
      setCount((prevCount) => prevCount + 1);
    }, 1000); // Change the interval duration as needed (in milliseconds)

    // Cleanup the interval when the component is unmounted
    return () => clearInterval(intervalId);
  }, []);

  // const toggleMic = () => {
  //   setMic(prev => !prev);
  // };

  return (
    <Modal
      transparent={true} // Set transparent prop to true
      visible={isModalVisible}
      animationType="slide">
      <View style={styles.modalContainer}>
        <View style={styles.innerContainer}>
          <Image style={styles.image} source={{ uri: image }} />
          <Text style={styles.nameTextStyle}>{name}</Text>

          {
            count ?
              <Text style={styles.nameTextStyle}>{formattedTime}</Text>
              :
              <Text style={styles.nameTextStyle}>1:2</Text>
          }

          <View style={styles.bottomDeck}>
            <TouchableOpacity
              style={{
                maxWidth: 60,
                width: '100%',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              onPress={() => {
                toggleMic()
              }}>
              {localMicOn ? (
                <FAIcon name="microphone" size={36} color="#000" />
              ) : (
                <FAIcon name="microphone-slash" size={36} color="#000" />
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.endCall} onPress={() => {
              leave()
            }}>
              <FAIcon
                style={{ transform: [{ rotate: '135deg' }] }}
                name="phone"
                size={30}
                color="#fff"
              />
            </TouchableOpacity>
          </View>
        </View>
        {remoteStream ? (
          <RTCView
            mirror={true}
            objectFit={'cover'}
            streamURL={remoteStream.toURL()}
            zOrder={0}
            style={{}}
          />
        ) : null}

        {/* <View style={{ flex: 1, backgroundColor: 'red' }}>
          {localStream ? (
            <RTCView
              mirror={true}
              objectFit={'cover'}
              streamURL={localStream.toURL()}
              style={{ flex: 1 }}
              zOrder={0}
            />
          ) : null}

          {remoteStream ? (
            <RTCView
              mirror={true}
              objectFit={'cover'}
              streamURL={remoteStream.toURL()}
              zOrder={0}
              style={{ flex: 1 }}
            />
          ) : null}
        </View> */}
      </View>
    </Modal>
  );
};

export default Call;

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgb(255, 255, 255)',
  },
  innerContainer: {
    flex: 1,
    width: '100%',
    padding: 20,
    alignItems: 'center',
    borderRadius: 10,
  },
  nameTextStyle: {
    fontSize: 24,
    color: 'black',
    fontWeight: '500',
    marginBottom: 20,
    textAlign: 'center',
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginTop: 25,
    marginBottom: 20,
  },
  endCall: {
    backgroundColor: 'red',
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  bottomDeck: {
    flexDirection: 'row',
    backgroundColor: '#e3e3e3',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 15,
    paddingHorizontal: 10,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopStartRadius: 10,
    borderTopEndRadius: 10,
  },
});
