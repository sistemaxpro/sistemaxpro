import React from 'react';
import { CreditCard, Calendar, Coins, ShieldCheck } from 'lucide-react';

const PaymentTermsCard = ({ contact, summary }) => {
  const creditLimit = Number(contact?.credit_limit) || 0;
  const currentBalance = summary?.metrics?.currentBalance || 0;
  const availableCredit = Math.max(creditLimit - currentBalance, 0);
  const paymentTerms = contact?.payment_terms ? `${contact.payment_terms} días` : 'No definido';
  const taxId = contact?.tax_id || 'No informado';

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-gray-500" />
          <h3 className="text-lg font-semibold text-gray-900">Condiciones comerciales</h3>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-start gap-3">
          <Calendar className="h-5 w-5 text-blue-500 mt-1" />
          <div>
            <p className="text-sm font-medium text-gray-700">Plazo de pago</p>
            <p className="text-sm text-gray-600">{paymentTerms}</p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Coins className="h-5 w-5 text-green-500 mt-1" />
          <div>
            <p className="text-sm font-medium text-gray-700">Límite de crédito</p>
            <p className="text-sm text-gray-600">
              {creditLimit > 0
                ? `₲${creditLimit.toLocaleString('es-PY')}`
                : 'Sin límite establecido'}
            </p>
            {creditLimit > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Disponible: ₲{availableCredit.toLocaleString('es-PY')}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-purple-500 mt-1" />
          <div>
            <p className="text-sm font-medium text-gray-700">RUC / Identificación</p>
            <p className="text-sm text-gray-600">{taxId}</p>
          </div>
        </div>
      </div>

      <div className="rounded-lg bg-blue-50 border border-blue-100 px-4 py-3 text-sm text-blue-700">
        {currentBalance > 0
          ? `Saldo actual con la empresa: ₲${currentBalance.toLocaleString('es-PY')}`
          : 'Este contacto no registra saldo pendiente actualmente.'}
      </div>
    </div>
  );
};

export default PaymentTermsCard;
