import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { useCart } from '../context/CartContext';
//import '../styles/Header.css';
import { Container, Row, Col, NavDropdown } from 'react-bootstrap';

const Header = () => {
  const location = useLocation();
  const { cart, toggleCart } = useCart();

};

export default Header;