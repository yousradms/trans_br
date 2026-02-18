import { API_BASE_URL } from '../../../config';
import { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import Language from '../../../components/UI/Languages';
import Logo from '../../../components/Auth/Logo';
import RedirectionLine from '../../../components/Auth/RedirectionLine';
import PrivacyPolicy from '../../../components/UI/PrivacyPolicy';
import LoginForm from './Form';

export default function Login({ isAdmin = false }) {
    const { t } = useTranslation();
    return(
        <div className='relative min-h-screen bg-[#111115] flex justify-center items-center'>
            <Language/>
            <div className='max-w-md w-full bg-[#18181C]/100 space-y-9 px-4 rounded-4xl border-1 border-[#3D3229]'>
                <Logo/>
                <LoginForm isAdminLogin={isAdmin}/>
                <RedirectionLine 
                    text={t("login.newHere")} 
                    link="/signup" 
                    linkText={t("login.createAccount")}
                />
                <PrivacyPolicy text={t("login.privacy")} />
            </div>
        </div>
    );
}