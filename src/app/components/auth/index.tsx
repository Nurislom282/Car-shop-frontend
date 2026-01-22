import React, { useState } from "react";
import { makeStyles } from "@material-ui/core/styles";
import Modal from "@material-ui/core/Modal";
import Backdrop from "@material-ui/core/Backdrop";
import Fade from "@material-ui/core/Fade";
import { Fab, Stack, TextField, Box, InputAdornment } from "@mui/material";
import styled, { keyframes } from "styled-components";
import LoginIcon from "@mui/icons-material/Login";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import LockIcon from "@mui/icons-material/Lock";
import { T } from "../../../lib/types/common";
import { Messages } from "../../../lib/config";
import { LoginInput, MemberInput } from "../../../lib/types/member";
import MemberService from "../../services/MemberService";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { useGlobals } from "../../hooks/useGlobals";

const floatAnimation = keyframes`
  0%, 100% {
    transform: translateY(0px) rotate(0deg);
  }
  50% {
    transform: translateY(-20px) rotate(5deg);
  }
`;

const pulseAnimation = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
`;

const shimmerAnimation = keyframes`
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
`;

const useStyles = makeStyles((theme) => ({
  modal: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  paper: {
    backgroundColor: "rgba(255, 255, 255, 0.95)",
    backdropFilter: "blur(20px)",
    border: "1px solid rgba(255, 255, 255, 0.3)",
    borderRadius: "24px",
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.1)",
    padding: 0,
    overflow: "hidden",
    position: "relative",
  },
  backdrop: {
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    backdropFilter: "blur(4px)",
  },
}));

const ModalImg = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  position: relative;
  z-index: 0;
`;

const DecorativeShape = styled.div<{ top?: string; left?: string; right?: string; bottom?: string; size?: string; delay?: string }>`
  position: absolute;
  width: ${props => props.size || '120px'};
  height: ${props => props.size || '120px'};
  border-radius: 50%;
  background: linear-gradient(135deg, rgba(215, 181, 134, 0.2) 0%, rgba(52, 52, 52, 0.1) 100%);
  top: ${props => props.top || 'auto'};
  left: ${props => props.left || 'auto'};
  right: ${props => props.right || 'auto'};
  bottom: ${props => props.bottom || 'auto'};
  animation: ${floatAnimation} 6s ease-in-out infinite;
  animation-delay: ${props => props.delay || '0s'};
  filter: blur(40px);
  z-index: 0;
`;

const FormTitle = styled.h2`
  background: linear-gradient(135deg, #343434 0%, #d7b586 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-size: 2rem;
  font-weight: 700;
  margin: 0 0 8px 0;
  text-align: center;
  position: relative;
  z-index: 1;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%);
    width: 60px;
    height: 4px;
    background: linear-gradient(90deg, transparent, #d7b586, transparent);
    border-radius: 2px;
  }
`;

const StyledTextField = styled(TextField)`
  & .MuiOutlinedInput-root {
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.8);
    transition: all 0.3s ease;
    
    &:hover {
      background: rgba(255, 255, 255, 0.95);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(215, 181, 134, 0.2);
    }
    
    &.Mui-focused {
      background: rgba(255, 255, 255, 1);
      box-shadow: 0 0 0 3px rgba(215, 181, 134, 0.1);
    }
  }
  
  & .MuiOutlinedInput-notchedOutline {
    border-color: rgba(215, 181, 134, 0.3);
    border-width: 2px;
  }
  
  & .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline {
    border-color: rgba(215, 181, 134, 0.5);
  }
  
  & .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline {
    border-color: #d7b586;
  }
  
  & .MuiInputLabel-root {
    color: #666;
    font-weight: 500;
    
    &.Mui-focused {
      color: #d7b586;
    }
  }
`;

const StyledFab = styled(Fab)`
  background: linear-gradient(135deg, #343434 0%, #5a5a5a 100%) !important;
  color: white !important;
  box-shadow: 0 4px 15px rgba(52, 52, 52, 0.4) !important;
  border-radius: 12px !important;
  padding: 12px 32px !important;
  font-weight: 600 !important;
  text-transform: none !important;
  transition: all 0.3s ease !important;
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(215, 181, 134, 0.3), transparent);
    transition: left 0.5s ease;
  }
  
  &:hover {
    transform: translateY(-3px) !important;
    box-shadow: 0 8px 25px rgba(52, 52, 52, 0.5) !important;
    
    &::before {
      left: 100%;
    }
  }
  
  &:active {
    transform: translateY(-1px) !important;
  }
`;

const FormContainer = styled(Stack)`
  position: relative;
  padding: 40px 50px !important;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 248, 255, 0.95) 100%);
  min-height: 550px;
  z-index: 1;
  display: flex;
  align-items: center;
`;

const IconWrapper = styled.div`
  position: absolute;
  top: 20px;
  right: 20px;
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, rgba(215, 181, 134, 0.1) 0%, rgba(52, 52, 52, 0.1) 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: ${pulseAnimation} 3s ease-in-out infinite;
  z-index: 2;
`;

const ImageOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(215, 181, 134, 0.3) 0%, rgba(52, 52, 52, 0.3) 100%);
  z-index: 3;
  opacity: 0.6;
  pointer-events: none;
`;

const ImageContainer = styled.div`
  position: relative;
  width: 55%;
  min-height: 550px;
  overflow: hidden;
  display: flex;
  align-items: stretch;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(215, 181, 134, 0.2) 0%, rgba(52, 52, 52, 0.2) 100%);
    z-index: 2;
    pointer-events: none;
  }
`;

interface AuthenticationModalProps {
  signupOpen: boolean;
  loginOpen: boolean;
  handleSignupClose: () => void;
  handleLoginClose: () => void;
}

export default function AuthenticationModal(props: AuthenticationModalProps) {
  const { signupOpen, loginOpen, handleSignupClose, handleLoginClose } = props;
  const classes = useStyles();

  const [memberNick, setMemberNick] = useState<string>("");
  const [memberPhone, setMemberPhone] = useState<string>("");
  const [memberPassword, setMemberPassword] = useState<string>("");
  const { setAuthMember, authMember } = useGlobals();

  /** HANDLERS **/

  const handelUsername = (e: T) => {
    setMemberNick(e.target.value);
  };

  const handelPhone = (e: T) => {
    setMemberPhone(e.target.value);
  };

  const handelPassword = (e: T) => {
    setMemberPassword(e.target.value);
  };

  const handlePasswordKeyDown = (e: T) => {
    if (e.key === "Enter" && signupOpen) {
      handleSignupRequest().then();
    } else if (e.key === "Enter" && loginOpen) {
      handleLoginRequest().then();
    }
  };

  const handleSignupRequest = async () => {
    try {
      const isFullfill =
        memberNick !== "" && memberPhone !== "" && memberPassword !== "";
      if (!isFullfill) {
        throw new Error(Messages.error3);
      }

      const signupInput: MemberInput = {
        memberNick: memberNick,
        memberPhone: memberPhone,
        memberPassword: memberPassword,
      };

      const member = new MemberService();
      const result = await member.signup(signupInput);

      setAuthMember(result);
      handleSignupClose();
    } catch (err) {
      console.log(err);
      handleSignupClose();
      sweetErrorHandling(err).then();
    }
  };

  const handleLoginRequest = async () => {
    try {
      const isFullfill = memberNick !== "" && memberPassword !== "";
      if (!isFullfill) throw new Error(Messages.error3);

      const loginInput: LoginInput = {
        memberNick: memberNick,
        memberPassword: memberPassword,
      };

      const member = new MemberService();
      const result = await member.login(loginInput);

      setAuthMember(result);
      handleLoginClose();
    } catch (err) {
      console.log(err);
      handleLoginClose();
      sweetErrorHandling(err).then();
    }
  };

  return (
    <div>
      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        className={classes.modal}
        open={signupOpen}
        onClose={handleSignupClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
          className: classes.backdrop,
        }}
      >
        <Fade in={signupOpen}>
          <Stack
            className={classes.paper}
            direction={"row"}
            sx={{ width: "900px", maxWidth: "95vw", position: "relative", minHeight: "550px" }}
          >
            <ImageContainer>
              <ModalImg src={"/img/auth.webp"} alt="camera" />
              <ImageOverlay />
              <DecorativeShape top="10%" left="10%" size="100px" delay="0s" />
              <DecorativeShape top="60%" right="15%" size="80px" delay="2s" />
              <DecorativeShape bottom="15%" left="20%" size="120px" delay="4s" />
            </ImageContainer>
            <FormContainer sx={{ alignItems: "center", width: "45%", minWidth: "400px" }}>
              <IconWrapper>
                <PersonIcon sx={{ color: "#d7b586", fontSize: 30 }} />
              </IconWrapper>
              <DecorativeShape top="-50px" right="-50px" size="200px" delay="1s" />
              <DecorativeShape bottom="-30px" left="-30px" size="150px" delay="3s" />
              <FormTitle>Create Account</FormTitle>
              <Box sx={{ mt: 4, width: "100%", maxWidth: "350px" }}>
                <StyledTextField
                  fullWidth
                  id="signup-username"
                  label="Username"
                  variant="outlined"
                  onChange={handelUsername}
                  sx={{ mb: 2 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon sx={{ color: "#d7b586", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <StyledTextField
                  fullWidth
                  id="signup-phone"
                  label="Phone Number"
                  variant="outlined"
                  onChange={handelPhone}
                  sx={{ mb: 2 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PhoneIcon sx={{ color: "#d7b586", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <StyledTextField
                  fullWidth
                  id="signup-password"
                  label="Password"
                  variant="outlined"
                  type="password"
                  onChange={handelPassword}
                  onKeyDown={handlePasswordKeyDown}
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: "#d7b586", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <StyledFab
                  variant="extended"
                  onClick={handleSignupRequest}
                  sx={{ width: "100%" }}
                >
                  <LoginIcon sx={{ mr: 1 }} />
                  Sign Up
                </StyledFab>
              </Box>
            </FormContainer>
          </Stack>
        </Fade>
      </Modal>

      <Modal
        aria-labelledby="transition-modal-title"
        aria-describedby="transition-modal-description"
        className={classes.modal}
        open={loginOpen}
        onClose={handleLoginClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{
          timeout: 500,
          className: classes.backdrop,
        }}
      >
        <Fade in={loginOpen}>
          <Stack
            className={classes.paper}
            direction={"row"}
            sx={{ width: "850px", maxWidth: "95vw", position: "relative", minHeight: "550px" }}
          >
            <ImageContainer>
              <ModalImg src={"/img/auth.webp"} alt="camera" />
              <ImageOverlay />
              <DecorativeShape top="15%" left="15%" size="90px" delay="0s" />
              <DecorativeShape top="65%" right="10%" size="110px" delay="2.5s" />
              <DecorativeShape bottom="10%" left="25%" size="100px" delay="5s" />
            </ImageContainer>
            <FormContainer sx={{ alignItems: "center", width: "45%", minWidth: "380px" }}>
              <IconWrapper>
                <LoginIcon sx={{ color: "#d7b586", fontSize: 30 }} />
              </IconWrapper>
              <DecorativeShape top="-40px" right="-40px" size="180px" delay="1.5s" />
              <DecorativeShape bottom="-25px" left="-25px" size="140px" delay="4s" />
              <FormTitle>Welcome Back</FormTitle>
              <Box sx={{ mt: 4, width: "100%", maxWidth: "330px" }}>
                <StyledTextField
                  fullWidth
                  id="login-username"
                  label="Username"
                  variant="outlined"
                  onChange={handelUsername}
                  sx={{ mb: 2 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon sx={{ color: "#d7b586", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <StyledTextField
                  fullWidth
                  id="login-password"
                  label="Password"
                  variant="outlined"
                  type="password"
                  onChange={handelPassword}
                  onKeyDown={handlePasswordKeyDown}
                  sx={{ mb: 3 }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: "#d7b586", fontSize: 20 }} />
                      </InputAdornment>
                    ),
                  }}
                />
                <StyledFab
                  variant="extended"
                  onClick={handleLoginRequest}
                  sx={{ width: "100%" }}
                >
                  <LoginIcon sx={{ mr: 1 }} />
                  Login
                </StyledFab>
              </Box>
            </FormContainer>
          </Stack>
        </Fade>
      </Modal>
    </div>
  );
}
