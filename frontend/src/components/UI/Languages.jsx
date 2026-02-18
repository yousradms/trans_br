import React from "react";
import { useTranslation } from "react-i18next";

export default function Language() {
    const { i18n } = useTranslation();

    const handleChange = (event) => {
        i18n.changeLanguage(event.target.value);
    }

    return (
        <div className="absolute top-6 right-6">
            <select 
                onChange={handleChange}
                value={i18n.language}
                className="px-5 py-2 bg-stone-800/80 backdrop-blur-sm text-amber-50 font-medium rounded-lg border border-amber-500/30 shadow-lg cursor-pointer hover:bg-stone-700/80 transition-colors focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
                <option value="en">EN</option>
                <option value="fr">FR</option>
                <option value="es">ES</option>
            </select>
        </div>
    );
}