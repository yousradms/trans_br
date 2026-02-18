import { API_BASE_URL } from '../../../config';
import { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { useTranslation } from "react-i18next";
import Logo from '../../../components/Auth/Logo';
import Input from '../../../components/Auth/Input';
import PasswordInput from '../../../components/Auth/PasswordInput';
import OrDevider from '../../../components/Auth/OrDevider';
import RedirectionLine from '../../../components/Auth/RedirectionLine';
import TermsOfService from '../../../components/UI/TermsOfService';
import PrivacyPolicy from '../../../components/UI/PrivacyPolicy'
import Language from '../../../components/UI/Languages';

export default function SignUp() {
    const { t } = useTranslation();
    const url = `${API_BASE_URL}/users/register`;
    const [formData, setFormData] = useState({});
    const [checkTerms, setUserTerms] = useState(false);
    const navigate = useNavigate();
    
    const handlechange = (event) => {
        setFormData({...formData, [event.target.id]: event.target.value});
    }
    
    const handleSubmit = async (event) => {
        event.preventDefault();
        try {
            const resp = await fetch(url, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            
            if (resp.ok) {
                alert(t("signup.success"));
                navigate("/login");
            } else {
                const data = await resp.json();
                alert(data.error || t("signup.failed"));
            }
        } catch(error) {
            console.log("error is", error);
            alert(t("signup.networkError"));
        }
    }
    
    const isFormValid = formData.username && formData.email && formData.password && checkTerms;
    const buttonStyleOn = "w-full py-4 bg-[#D4A574] text-[#1A1410] font-semibold rounded-xl hover:bg-[#C49564] transition-colors";
    const buttonStyleOff = "w-full py-4 bg-[#2A2420] text-[#6B5D52] font-semibold rounded-xl cursor-not-allowed";
    
    return (
        <div className='relative min-h-screen bg-[#111115] flex justify-center items-center'>
            <Language/>
            <div className="max-w-md w-full bg-[#18181C]/100 space-y-9 px-4 py-2 rounded-4xl border-1 border-[#3D3229]">
                <Logo />
                <div className='text-[#E5E5E5]'>
                    <p className='text-[24px] text-white font-medium text-center mb-3'>
                        {t("signup.title")}
                    </p>

                    <div className='flex flex-col gap-y-4 mt-5 py-5 rounded-2xl border-1 border-[#2A2420] max-w-md mx-3 px-6 py-0'>
                        <Input 
                            htmlFor="username"
                            text={t("signup.username")}
                            id='username'
                            type='text'
                            onChange={handlechange}
                        />
                        <Input 
                            htmlFor="email"
                            text={t("signup.email")}
                            id="email"
                            type="email"
                            onChange={handlechange}
                        />
                        <PasswordInput
                            htmlFor='password'
                            text={t("signup.password")}
                            id='password'
                            onChange={handlechange}
                        />
                        <button 
                            disabled={!isFormValid}
                            onClick={handleSubmit}
                            className={isFormValid ? buttonStyleOn : buttonStyleOff}>
                            {t("signup.button")}
                        </button>
                    </div>

                    <OrDevider />
                    <RedirectionLine 
                        text={t("signup.haveAccount")} 
                        link="/login" 
                        linkText={t("signup.login")} 
                    />
                    <TermsOfService
    ischecked={checkTerms}
    onChange={() => setUserTerms(!checkTerms)}
    text={t("signup.terms")}
    linkText={t("signup.termsLink")}
/>
<PrivacyPolicy text={t("signup.privacy")} />

                </div>
            </div>
        </div>
    );
}