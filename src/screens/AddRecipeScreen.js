import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity,  Alert, StatusBar,StyleSheet
} from 'react-native';
import { C, F } from '../theme';
import {  BackButton } from '../atoms';

const OptionCard = ({ icon, title, onPress, subTitle }) => (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Text style={styles.icon}>{icon}</Text>
      <View>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSubTitle}>{subTitle}</Text>
      </View>  
    </TouchableOpacity>
  );

export default function AddRecipeScreen({ 
  onBack,
  onAddManually, 
  onAddAsImage,
  onAddAsOneText
}) 
  {

  
return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <BackButton onPress={onBack} color={C.espresso} />
          <Text style={styles.headerTitle}>Add A Recipe</Text>
        </View>
        <Text style={styles.subTitle}>How do you want to add your recipe?</Text>
      </View>

      {/* Selection Options */}
      <View style={styles.optionsContainer}>
        <OptionCard 
          icon="✍🏻" 
          title="Add Manually" 
          onPress={onAddManually} 
          subTitle="Add ingredients and instruction one by one."
        />
        <OptionCard 
          icon="🗒️" 
          title="Paste a recipe" 
          onPress={onAddAsOneText} 
          subTitle="Paste a recipe from a webpage or document."
        />
        <OptionCard 
          icon="📷" 
          title="Upload an image" 
          onPress={onAddAsImage} 
          subTitle="Save a photo of a recipe card or screenshot."
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: C.parchment 
  },
  header: { 
    backgroundColor: C.warmWhite, 
    paddingTop: 60, 
    paddingHorizontal: 20, 
    paddingBottom: 22 
  },
  headerRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 20
  },
  headerTitle: { 
    fontFamily: F.serif, 
    color: C.espresso, 
    fontSize: 22, 
    fontWeight: '700', 
    marginLeft: 20 
  },
  subTitle: { 
    fontFamily: F.serif, 
    color: C.espresso, 
    fontSize: 16, 
    fontWeight: '400', 
    marginTop: 15, 
    marginLeft: 55 
  },
  optionsContainer: { 
    marginHorizontal: 20, 
    marginTop: 20, 
    gap: 15
  },
  card: { 
    backgroundColor: C.warmWhite, 
    padding: 20, 
    borderRadius: 14, 
    flexDirection: 'row', 
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border
  },
  icon: { 
    fontSize: 24, 
    backgroundColor: C.muted,
    borderRadius:50,
    width: 50,
    height: 50,
    textAlign: 'center',
    lineHeight: 50,
  },
  cardTitle: { 
    fontFamily: F.serif, 
    color: C.espresso, 
    fontSize: 18, 
    fontWeight: '600', 
    marginLeft: 20 
  },
  cardSubTitle: { 
    fontFamily: F.serif, 
    color: C.espresso, 
    fontSize: 14, 
    fontWeight: '400', 
    marginLeft: 20, 
    marginTop: 4 
  },
});