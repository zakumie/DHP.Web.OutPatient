import React from "react";
import { Text, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
    boldText: {
        fontFamily: 'Helvetica-Bold'
    }
});

interface BoldTextProps {
    children: React.ReactNode;
}

const BoldText: React.FC<BoldTextProps> = ({ children }) => (
    <Text style={styles.boldText}>{children}</Text>
);

export default BoldText;
