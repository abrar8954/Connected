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
// import TextInputContainer from '../client_webrtc/components/TextInputContainer';
// import CallEnd from '../../asset/CallEnd';
import CallAnswer from '../../assets/icons/video_calling/CallAnswer';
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
import OutgoingCallScreen from './OutgoingCallScreen';
import WebrtcRoomScreen from './WebrtcRoomScreen';

const IncomingCallScreen = ({setType, otherUserId, callJoin}) => {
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
              fontSize: 36,
              marginTop: 12,
              color: '#ffff',
            }}>
            {otherUserId} is calling..
          </Text>
        </View>
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <TouchableOpacity
            onPress={() => {
              setType('WEBRTC_ROOM');
              callJoin();
            }}
            style={{
              backgroundColor: 'green',
              borderRadius: 30,
              height: 60,
              aspectRatio: 1,
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <CallAnswer height={28} fill={'#fff'} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  export default IncomingCallScreen;