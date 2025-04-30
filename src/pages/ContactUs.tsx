import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import React, { useState } from 'react';
import { fetchAPI } from '../utils/api';
import { toast } from 'react-toastify';
import Spinner from '../components/Spinner';

const ContactUs: React.FC = () => {
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [isFetching, setFetchDoing] = useState<boolean>(false);

  const handleSubmit = async () => {
    try {
      setFetchDoing(true);

      await fetchAPI(
        `/admin/contact`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            accept: 'application/json',
          },
          body: JSON.stringify({name, email, subject, message}),
        }
      );

      toast.success("Submitted successfully");
    } catch (error) {
      console.error('Error fetching a suggestion', error);
      toast.error("Error fetching a suggestion");
    } finally {
      setFetchDoing(false);
    }
  } 

  return (
    <div className="flex lg:flex-row flex-col w-full justify-space h-screen">
      <div
        className="lg:w-1/2 lg:max-w-[630px] lg:rounded-b-[350px] lg:pt-[48.5%] pt-[41.7%] h-0 lg:bg-contain bg-cover w-full shadow-custom-card bg-center relative z-10"
        style={{ backgroundImage: 'url(/main_slide1.png)' }}
      ></div>
      <img
        className="lg:block hidden absolute inset-0 z-0 bg-transparent w-[36%] max-w-[701px]"
        src="/get_more_slide2.svg"
        alt="image1"
      />
      <div className="flex flex-col items-center w-full sm:mt-[140px] mt-[38px] sm:px-20 px-8">
        <form
          className="p-4 md:p-5 lg:w-1/2 w-full"
          onSubmit={(e) => {
            e.preventDefault(); // prevent default form submission
            if ((e.target as HTMLFormElement).checkValidity()) {
              handleSubmit();
            }
          }}
        >
          <div className="grid gap-4 mb-4 grid-cols-2">
            <div className="col-span-2">
              <label htmlFor="name" className="block mb-2 text-md font-medium text-gray-900 dark:text-white">Name</label>
              <input
                type="text" 
                name="name" 
                id="name" 
                className="bg-gray-50 border border-gray-300 text-gray-900 text-md rounded-lg focus:border-primary block w-full p-2.5" placeholder="Type your name" required 
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="name" className="block mb-2 text-md font-medium text-gray-900 dark:text-white">Email</label>
              <input
                type="email"
                name="email" 
                id="email"
                className="bg-gray-50 border border-gray-300 text-gray-900 text-md rounded-lg focus:border-primary block w-full p-2.5" placeholder="Type your email" required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="subject" className="block mb-2 text-md font-medium text-gray-900 dark:text-white">Subject</label>
              <input 
                type="text" 
                name="subject" 
                id="subject" 
                className="bg-gray-50 border border-gray-300 text-gray-900 text-md rounded-lg focus:border-primary block w-full p-2.5" placeholder="Type subject" required 
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>
            <div className="col-span-2">
              <label htmlFor="description" className="block mb-2 text-md font-medium text-gray-900 dark:text-white">Message</label>
              <textarea
                id="description"
                rows={6}
                className="block p-2.5 w-full text-md text-gray-900 bg-gray-50 rounded-lg border border-gray-300 focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" placeholder="Write your message here" required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              ></textarea>
            </div>
          </div>
          <div className="flex w-full justify-center">
            <button
              type="submit" 
              className="text-white inline-flex justify-center items-center bg-blue-700 hover:bg-blue-800 focus:ring-4 focus:outline-none focus:ring-blue-300 font-medium rounded-lg text-sm px-8 py-2.5 text-center flex gap-x-2 w-full"
              disabled={isFetching}
            >
              {isFetching ? <Spinner /> : <FontAwesomeIcon icon={faPaperPlane} /> }
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactUs;
