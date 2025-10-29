import React from 'react';
import { Clock, CheckCircle, Phone, Mail, MessageSquare, AlertTriangle } from 'lucide-react';

const iconByType = {
  call: Phone,
  email: Mail,
  meeting: MessageSquare,
  task: CheckCircle,
  follow_up: AlertTriangle
};

const statusChip = {
  completed: { label: 'Completado', classes: 'bg-green-100 text-green-700' },
  pending: { label: 'Pendiente', classes: 'bg-yellow-100 text-yellow-700' },
  cancelled: { label: 'Cancelado', classes: 'bg-red-100 text-red-700' }
};

const formatDateTime = (dateString) => {
  if (!dateString) return 'Sin fecha';
  return new Date(dateString)?.toLocaleString('es-PY', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const ActivityTimeline = ({ activities = [], contact }) => {
  if (!activities?.length) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Actividad reciente</h3>
        <div className="flex items-center justify-center flex-col py-8 text-center text-gray-500">
          <Clock className="h-10 w-10 mb-3 text-gray-300" />
          <p>No se registraron actividades para este contacto en los últimos períodos.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Actividad reciente</h3>
        <p className="text-sm text-gray-500 mt-1">
          Últimas interacciones registradas para {contact?.first_name} {contact?.last_name}
        </p>
      </div>

      <ul className="divide-y divide-gray-200">
        {activities?.map((activity) => {
          const Icon = iconByType[activity?.activity_type] || MessageSquare;
          const status = statusChip[activity?.status] || statusChip.pending;

          return (
            <li key={activity?.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                  <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-semibold text-gray-900">
                        {activity?.activity_subject || 'Actividad registrada'}
                      </h4>
                      <p className="text-xs text-gray-500">
                        {formatDateTime(activity?.activity_date)} · Registrado por{' '}
                        {activity?.created_by?.full_name || 'usuario desconocido'}
                      </p>
                    </div>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status.classes}`}>
                      {status.label}
                    </span>
                  </div>
                  {activity?.notes && (
                    <p className="mt-3 text-sm text-gray-600 whitespace-pre-line">
                      {activity?.notes}
                    </p>
                  )}
                  {activity?.next_follow_up && (
                    <p className="mt-2 text-xs text-blue-600">
                      Próximo seguimiento: {formatDateTime(activity?.next_follow_up)}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default ActivityTimeline;
