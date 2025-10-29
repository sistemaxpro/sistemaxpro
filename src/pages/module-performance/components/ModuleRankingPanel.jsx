import React from 'react';
import Icon from '../../../components/AppIcon';

const ModuleRankingPanel = ({ modules }) => {
  const getRankIcon = (rank) => {
    if (rank === 1) return { icon: 'Trophy', color: 'text-yellow-500' };
    if (rank === 2) return { icon: 'Medal', color: 'text-gray-400' };
    if (rank === 3) return { icon: 'Award', color: 'text-amber-600' };
    return { icon: 'Hash', color: 'text-muted-foreground' };
  };

  const getGrowthColor = (growth) => {
    if (growth > 0) return 'text-success';
    if (growth < 0) return 'text-error';
    return 'text-muted-foreground';
  };

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-neumorphic-outset">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-foreground">Ranking de Módulos</h3>
          <p className="text-sm text-muted-foreground">Por adopción y crecimiento</p>
        </div>
        <Icon name="BarChart3" size={20} className="text-muted-foreground" />
      </div>
      <div className="space-y-4">
        {modules?.map((module, index) => {
          const rank = index + 1;
          const rankInfo = getRankIcon(rank);
          
          return (
            <div key={module.id} className="flex items-center space-x-3 p-3 rounded-lg hover:bg-muted transition-colors">
              <div className="flex items-center justify-center w-8 h-8">
                <Icon name={rankInfo?.icon} size={16} className={rankInfo?.color} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="text-sm font-medium text-foreground truncate">{module.name}</h4>
                  <span className="text-xs text-muted-foreground">#{rank}</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-16 bg-muted rounded-full h-2">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-300"
                        style={{ width: `${module.adoption}%` }}
                      ></div>
                    </div>
                    <span className="text-xs text-muted-foreground">{module.adoption}%</span>
                  </div>
                  
                  <div className={`flex items-center space-x-1 text-xs ${getGrowthColor(module.growth)}`}>
                    <Icon 
                      name={module.growth > 0 ? 'TrendingUp' : module.growth < 0 ? 'TrendingDown' : 'Minus'} 
                      size={12} 
                    />
                    <span>{Math.abs(module.growth)}%</span>
                  </div>
                </div>
                
                <div className="mt-2 text-xs text-muted-foreground">
                  {module.users?.toLocaleString()} usuarios activos
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <button className="w-full text-sm text-primary hover:text-primary/80 font-medium transition-colors">
          Ver ranking completo
        </button>
      </div>
    </div>
  );
};

export default ModuleRankingPanel;