import React, { useRef } from 'react';
import { IoCloseSharp } from 'react-icons/io5';
import { FaPrint } from 'react-icons/fa';
import { useReactToPrint } from 'react-to-print';

interface PrintProps {
  setView: React.Dispatch<React.SetStateAction<boolean>>;
  url?: string; // Optional URL prop (kept for completeness, not used in print)
}

export default function Print({ setView, url = 'https://nescopharm.com/dispatch' }: PrintProps) {
  const componentRef = useRef<HTMLDivElement>(null);

  const hidePrint = () => {
    setView(false);
  };

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: 'Dispatch_Details_DSP-0004',
    pageStyle: `
      @media print {
        body * {
          visibility: hidden;
        }
        #print-content, #print-content * {
          visibility: visible;
        }
        #print-content {
          position: absolute;
          left: 0;
          top: 0;
          width: 100%;
        }
        .no-print {
          display: none;
        }
      }
    `,
  });

  const onPrintClick = () => {
    handlePrint();
  };

  // Use the provided date and time (03:12 PM EAT, October 13, 2025)
  const currentDateTime = new Date('2025-10-13T15:12:00+03:00').toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Nairobi',
    timeZoneName: 'short',
  });

  // Static data for who printed
  const printedBy = 'Admin User';

  return (
    <main className="fixed top-12 right-0 border border-gray-300 h-[75%] w-fit mt-8 bg-white overflow-y-auto shadow-lg rounded-lg">
      {/* Enhanced Dialog Menu (not printed, moved to top) */}
      <div className="flex justify-between items-center p-4 bg-gray-100 border-b border-gray-300 no-print">
        <h2 className="text-xl font-semibold text-gray-800">Print Dispatch</h2>
        <div className="flex gap-3">
          <button
            onClick={onPrintClick}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
          >
            <FaPrint className="text-sm" />
            Print Document
          </button>
          <button
            onClick={hidePrint}
            className="flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors duration-200"
          >
            <IoCloseSharp className="text-sm" />
            Cancel
          </button>
        </div>
      </div>

      {/* Header section (not printed) */}
      <div className="flex flex-col p-4 bg-yellow-300 no-print">
        <div className="flex gap-2">
          <h2 className="h-20 w-20 rounded-full bg-green-400 flex justify-center items-center p-2">
            NESCO...
          </h2>
          <div className="flex flex-col">
            <h2 className="font-bold text-xl underline uppercase">
              Nescopharm Africa Ltd.
            </h2>
            <h2>
              P.O BOX 6577-00100, Nairobi-Kenya, Kampala Road, off Enterprise
              Road, Mob: +254 750 358, +254 741 537 895
            </h2>
            <h2>
              Email: info@nescopharm.com | admin@nescopharm.com |
              accounts@nescopharm.com | sales@nescopharm.com
            </h2>
          </div>
        </div>
      </div>

      {/* Printable content */}
      <div id="print-content" ref={componentRef}>
        <h2 className="px-4 py-2 text-lg font-bold">Dispatch Details for DSP-0004</h2>
        <section className="flex flex-col p-4 bg-yellow-300">
          {/* total cartons */}
          <p className="text-xl font-semibold uppercase py-4">
            Total No of Cartons - <span className="text-xl font-bold">70</span>
          </p>

          {/* break line */}
          <div className="border-b-2 border-gray-700 w-full" />

          {/* carton no */}
          <p className="text-xl font-semibold uppercase py-4">
            Carton No: <span className="text-xl font-bold">DSP-0004/2025</span>
          </p>

          {/* break line */}
          <div className="border-b-2 border-gray-700 w-full" />

          <div className="flex flex-col gap-4 uppercase">
            <p>To</p>
            <div className="flex flex-col font-bold text-lg gap-6">
              <p>
                Name of the client: <span className="pl-4">xyz</span>
              </p>
              <p>
                Address: <span className="pl-4">xyz</span>
              </p>
              <p>
                Area name and county: <span className="pl-4">xyz</span>
              </p>
              <p>
                Client name: <span className="pl-4">xyz</span>
              </p>
              <p>
                Mobile no: <span className="pl-4">xyz</span>
              </p>
              <p>
                Courier sent through: <span className="pl-4">xyz</span>
              </p>
            </div>
          </div>

          {/* Print Time and Printed By */}
          <div className="pt-6 text-sm">
            <p>Print Time: {currentDateTime}</p>
            <p>Printed by: {printedBy}</p>
          </div>
        </section>
      </div>
    </main>
  );
}