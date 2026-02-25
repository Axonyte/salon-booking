import React from 'react';
import { Image, View } from 'react-native';
import { useSignedUrl } from '../../hooks/useSignedUrl';

const SignedImage = ({ imageKey, style }) => {
    const { data: signedUrl } = useSignedUrl(imageKey);
    const [error, setError] = React.useState(false);

    // Reset error if key changes
    React.useEffect(() => {
        setError(false);
    }, [imageKey]);

    const uri = error ? null : (signedUrl || (imageKey?.startsWith('http') || imageKey?.startsWith('blob:') || imageKey?.startsWith('file:') ? imageKey : null));

    if (!uri) return <View style={[style, { backgroundColor: '#f0f0f0' }]} />;

    return (
        <Image
            source={{ uri }}
            style={style}
            onError={() => {
                // Only set error if it's a blob/file that likely failed
                if (uri?.startsWith('blob:') || uri?.startsWith('file:')) {
                    setError(true);
                }
            }}
        />
    );
};

export default SignedImage;
