import React, { useEffect, useState, useRef } from 'react';
import {
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
// import TextInputContainer from '../reusable_components/TextInputContainer';
import CallEnd from '../../assets/icons/video_calling/CallEnd';
// import CallAnswer from '../../asset/CallAnswer';
// import MicOn from '../../asset/MicOn';
// import MicOff from '../../asset/MicOff';
// import VideoOn from '../../asset/VideoOn';
// import VideoOff from '../../asset/VideoOff';
// import CameraSwitch from '../../asset/CameraSwitch';
// import IconContainer from '../client_webrtc/components/IconContainer';
// import SocketIOClient from 'socket.io-client'; // import socket io
// import WebRTC 
import {
  mediaDevices,
  RTCPeerConnection,
  RTCView,
  RTCIceCandidate,
  RTCSessionDescription,
} from 'react-native-webrtc';
import InCallManager from 'react-native-incall-manager';
import JoinScreen from './JoinScreen';
import IncomingCallScreen from './IncomingCallScreen';
import WebrtcRoomScreen from './WebrtcRoomScreen';

const OutgoingCallScreen = ({ setType, otherUserId, }) => {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'space-around',
        backgroundColor: '#050A0E',
      }}>
      <View
        style={{
          padding: 35,
          justifyContent: 'center',
          alignItems: 'center',
          borderRadius: 14,
        }}>
        <Text
          style={{
            fontSize: 16,
            color: '#D0D4DD',
          }}>
          Calling to...
        </Text>

        <Text
          style={{
            fontSize: 36,
            marginTop: 12,
            color: '#ffff',
            letterSpacing: 6,
          }}>
          {otherUserId}
        </Text>
      </View>
      <View
        style={{
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <TouchableOpacity
          onPress={() => {
            setType('CHATSC');
            otherUserId.current = null;
          }}
          style={{
            backgroundColor: '#FF5D5D',
            borderRadius: 30,
            height: 60,
            aspectRatio: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <CallEnd width={50} height={12} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default OutgoingCallScreen;