"use client";
import React from 'react';
import { Check } from 'lucide-react';

const OrderTimeline = ({ status }) => {
  const steps = [
    { label: 'Order Placed', status: 'placed' },
    { label: 'Packed', status: 'packed' },
    { label: 'Shipped', status: 'shipped' },
    { label: 'Out for Delivery', status: 'out-for-delivery' },
    { label: 'Delivered', status: 'delivered' },
  ];

  const currentStep = steps.findIndex(s => s.status === status);

  return (
    <div className="flex flex-col gap-6 py-6 px-10">
      {steps.map((step, index) => (
        <div key={index} className="flex gap-6 relative">
          {/* Vertical Line */}
          {index < steps.length - 1 && (
            <div className={`absolute left-[9px] top-6 w-[2px] h-[calc(100%+8px)] ${index < currentStep ? 'bg-green-500' : 'bg-gray-200'}`} />
          )}

          {/* Circle */}
          <div className={`mt-1 h-5 w-5 rounded-full flex items-center justify-center shrink-0 z-10 ${index <= currentStep ? 'bg-green-500' : 'bg-gray-200'}`}>
            {index <= currentStep && <Check size={12} className="text-white" strokeWidth={4} />}
          </div>

          <div className="flex flex-col">
            <span className={`text-sm font-bold ${index <= currentStep ? 'text-black' : 'text-gray-400'}`}>
              {step.label}
            </span>
            <span className="text-xs text-gray-400">
               {index <= currentStep ? 'Thu, 24th Apr 2026' : 'Yet to happen'}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default OrderTimeline;
