import { View, Text } from 'react-native'
import React from 'react'
import { Icon } from '@rneui/themed';

const CallsScreen = () => {
  return (
    <View style={{ flex: 1 }}>
      <View style={{ height: 55, marginTop: 20 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 19 }}>

          <View style={{ width: 55, height: 55, borderRadius: 55 / 2, backgroundColor: '#00A984', justifyContent: 'center', alignItems: 'center' }}>
            {/* <Icon name={icon} size={20} color={'#fff'} /> */}
            <Icon
              name={'link'}
              type={'antdesign'}
              color='#fff'
              size={25}
            />
          </View>
          <View >
            <Text style={{
              fontSize: 18,
              // textAlign: 'center',
              fontWeight: '500',
              // marginTop: 2,
              color: '#000',
              marginLeft: 18,
            }}>Create call link</Text>

            <Text style={{
              fontSize: 18,
              // textAlign: 'center',
              fontWeight: '300',
              // marginTop: 2,
              color: '#000',
              marginLeft: 18,
              maxWidth: 255
            }}>Share a link for your whatsApp call</Text>
          </View>

        </View>
      </View>

      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{
          fontSize: 18,
          // textAlign: 'center',
          fontWeight: '300',
          // marginTop: 2,
          color: '#000',
          marginLeft: 18,
        }}>To start calling contacts who have</Text>

        <View style={{ flexDirection: 'row' }}>
          <Text style={{
            fontSize: 18,
            // textAlign: 'center',
            fontWeight: '300',
            // marginTop: 2,
            color: '#000',
            marginLeft: 18,
          }}>WhatsApp, tap  </Text>

          <Icon
            name={'add-call'}
            type={'materialicon'}
            color='#7A7E81'
            size={25}
          />

          <Text style={{
            fontSize: 18,
            // textAlign: 'center',
            fontWeight: '300',
            // marginTop: 2,
            color: '#000',
            marginLeft: 18,
          }}>at the bottom of</Text>

        </View>

        <Text style={{
          fontSize: 18,
          // textAlign: 'center',
          fontWeight: '300',
          // marginTop: 2,
          color: '#000',
          marginLeft: 18,
        }}>your screen.</Text>
      </View>
    </View>
  )
}

export default CallsScreen