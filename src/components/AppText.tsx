import React from 'react';
import { Text, TextProps } from 'react-native';
import { FontFamily } from '../constants/fonts';

export default function AppText({ style, ...props }: TextProps) {
  return (
    <Text
      {...props}
      style={[style, { fontFamily: FontFamily.OutfitRegular }]}
    />
  );
}
